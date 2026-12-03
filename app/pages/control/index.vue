<template>
  <div class="meeting-list-page">
    <div class="meeting-list-page__card">
      <div class="meeting-list-page__title">ควบคุมการประชุม</div>

      <div class="meeting-control-set">
        <span class="meeting-control-set__label">ชุด :</span>
        <span class="meeting-control-set__value">{{ setLabel || "-" }}</span>
      </div>

      <div class="meeting-list-filter">
        <div class="meeting-list-filter__fields">
          <UCFormField
            label="ครั้งที่"
            name="meeting_no"
            class="meeting-list-filter__field"
          >
            <UCInput
              v-model="filters.meetingNo"
              placeholder="กรอกครั้งที่"
              @keyup.enter="onSearch"
            />
          </UCFormField>

          <UCFormField
            label="วันที่ประชุม"
            name="meeting_date"
            class="meeting-list-filter__field"
          >
            <UCInputDatePicker
              v-model="filters.meetingDate"
              placeholder="เลือกวันที่ประชุม"
              mode="date"
            />
          </UCFormField>

          <UCFormField
            label="สถานที่"
            name="location"
            class="meeting-list-filter__field"
          >
            <UCInput
              v-model="filters.location"
              placeholder="กรอกสถานที่"
              @keyup.enter="onSearch"
            />
          </UCFormField>

          <UCButton type="search" label="ค้นหา" @click="onSearch" />
        </div>
      </div>

      <MeetingListTable
        :items="items"
        :loading="loading"
        :pagination="pagination"
        :page-sizes="[5, 10, 20, 30]"
        action-class="w-[170px]"
        @page-change="onPageChange"
        @page-size-change="onPageSizeChange"
      >
        <template #action="{ item }">
          <div
            v-if="item.status === 'waiting' || item.status === 'meeting'"
            class="flex flex-col items-center gap-1"
          >
            <p
              v-if="item.status === 'meeting'"
              class="m-0 whitespace-nowrap text-[11px] font-medium text-[#0066da]"
            >
              เริ่มประชุมแล้ว {{ formatStartedAt(item.meetingDate) }}
            </p>
            <UCButton
              type="primary"
              :label="item.status === 'meeting' ? 'จบการประชุม' : 'เริ่มการประชุม'"
              :disabled="actingId === item.id"
              @click="onControl(item)"
            />
          </div>
        </template>
      </MeetingListTable>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from "vue";
import type {
  CommitteeSet,
  MeetingListFilters,
  MeetingListItem,
  MeetingListQuery,
  MeetingStatus,
} from "#shared/types/meeting";
import { MEETING_STATUS_LABEL } from "#shared/types/meeting";
import { usePagination } from "~/composables/usePagination";
import service from "~/service";
import { formatDate } from "~/utils/format/date";

const STATUSES = new Set<MeetingStatus>([
  "draft",
  "waiting",
  "meeting",
  "in_progress",
  "ended",
  "completed",
]);

const currentSet = ref<CommitteeSet | null>(null);
const loading = ref(true);
const actingId = ref("");
const items = ref<MeetingListItem[]>([]);
const filters = ref<MeetingListFilters>({
  meetingNo: "",
  meetingDate: undefined,
  location: "",
});

const query = reactive<MeetingListQuery>({
  from: 0,
  size: 10,
  sort_by: "start_at",
  order_by: "desc",
  statuses: "waiting,meeting",
});

const { pagination, setPagination, applyPage, applyPageSize } = usePagination(
  query.size,
);

const setLabel = computed(() => {
  const set = currentSet.value;
  if (!set) return "";
  const year = set.year?.trim?.() ?? "";
  const setNo = set.set_number ?? "";
  if (!year) return `ชุดที่ ${setNo}`;
  const nextYear = Number(year);
  const endYear = Number.isFinite(nextYear) ? String(nextYear + 1) : year;
  return `ชุดที่ ${setNo} (01/10/${year} - 30/09/${endYear})`;
});

const mapRow = (e: any): MeetingListItem => {
  const statusRaw = e?.status ?? "waiting";
  const status: MeetingStatus = STATUSES.has(statusRaw) ? statusRaw : "waiting";
  const year = e?.meeting_set?.year?.trim?.() ?? "";
  const meetingNo =
    e?.meeting_no == null
      ? "-"
      : year
        ? `${e.meeting_no}/${year}`
        : String(e.meeting_no ?? "");

  return {
    id: e?.id ?? "",
    meetingNo,
    meetingDate: e?.start_at ?? "",
    committee: e?.meeting_committee?.name?.trim?.() || "-",
    location: e?.location?.trim?.() || "-",
    attendees: e?.member_count ?? 0,
    status,
    statusName: e?.status_name?.trim?.() || MEETING_STATUS_LABEL[status],
    topicCount: e?.topic_count ?? 0,
    approvedTopicCount: e?.approved_topic_count ?? 0,
  };
};

const formatStartedAt = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleTimeString("th-TH", {
    timeZone: "Asia/Bangkok",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }) + " น.";
};

const formatDuration = (startAt: string) => {
  const start = new Date(startAt).getTime();
  if (Number.isNaN(start)) return "-";
  const mins = Math.max(0, Math.floor((Date.now() - start) / 60000));
  const hours = Math.floor(mins / 60);
  const remain = mins % 60;
  if (hours <= 0) return `${remain} นาที`;
  if (remain <= 0) return `${hours} ชม.`;
  return `${hours} ชม. ${remain} นาที`;
};

const countEndSummary = async (item: MeetingListItem) => {
  let present = 0;
  let totalMembers = item.attendees;
  let considered = item.approvedTopicCount ?? 0;
  let totalTopics = item.topicCount ?? 0;
  let resolutionCount = considered;

  try {
    const [infoResp, membersResp] = await Promise.all([
      service.meeting.getMeeting(item.id),
      service.meeting.getMeetingMembers(item.id),
    ]);
    const info = infoResp as any;
    const members = membersResp as any;

    if (members?.code == "200" && Array.isArray(members.data)) {
      totalMembers = members.data.length;
      present = members.data.filter(
        (m: any) => m?.attendance_status != null && m.attendance_status !== "",
      ).length;
    }

    const agendas = info?.data?.agendas;
    if (info?.code == "200" && Array.isArray(agendas)) {
      const topics = agendas.flatMap((a: any) =>
        Array.isArray(a?.topics) ? a.topics : [],
      );
      totalTopics = topics.length;
      considered = topics.filter(
        (t: any) =>
          t?.resolution_type != null ||
          (typeof t?.resolution_note === "string" &&
            t.resolution_note.trim() !== ""),
      ).length;
      resolutionCount = topics.filter(
        (t: any) => t?.resolution_status != null || t?.resolution_type != null,
      ).length;
    }
  } catch {
    // ใช้ค่าจากรายการเมื่อดึงรายละเอียดไม่ได้
  }

  return {
    present,
    totalMembers,
    considered,
    totalTopics,
    resolutionCount,
    agendaCount: totalTopics,
  };
};

const parseMeetingNo = (raw: string): number | undefined => {
  const head = raw.trim().split("/")[0]?.trim() ?? "";
  if (!head) return undefined;
  const n = Number(head);
  return Number.isInteger(n) && n >= 1 ? n : undefined;
};

const syncFiltersToQuery = () => {
  query.meeting_no = parseMeetingNo(filters.value.meetingNo);
  const meetingDate = filters.value.meetingDate?.trim();
  query.meeting_date = meetingDate ? meetingDate.slice(0, 10) : undefined;
  const location = filters.value.location.trim();
  query.location = location || undefined;
  query.meeting_set_id = currentSet.value?.id || undefined;
  query.statuses = "waiting,meeting";
};

const fetchCurrentSet = async () => {
  try {
    const resp = await service.meeting.getCommitteeSets({
      from: 0,
      size: 99,
    });
    const { data, code } = resp as any;
    const rows: CommitteeSet[] = code == "200" && Array.isArray(data) ? data : [];
    currentSet.value =
      rows.reduce<CommitteeSet | null>((latest, row) => {
        if (!latest) return row;
        return (row.set_number ?? 0) > (latest.set_number ?? 0) ? row : latest;
      }, null) ?? null;
  } catch (err: any) {
    currentSet.value = null;
    showAlert({
      type: "warning",
      title: "ดึงข้อมูลชุดไม่สำเร็จ",
      text: err?.message || "",
      isToast: true,
    });
  }
};

const fetchList = async () => {
  loading.value = true;
  syncFiltersToQuery();

  try {
    const resp = await service.meeting.getMeetings({ ...query });
    const { data, code, paginate } = resp as any;
    items.value = code == "200" && Array.isArray(data) ? data.map(mapRow) : [];
    setPagination(paginate ?? { from: 0, size: query.size, total: 0 });
  } catch (err: any) {
    items.value = [];
    setPagination({ from: 0, size: query.size, total: 0 });
    showAlert({
      type: "warning",
      title: "ดึงข้อมูลไม่สำเร็จ",
      text: err?.message || "",
      isToast: true,
    });
  } finally {
    loading.value = false;
  }
};

const onSearch = () => {
  query.from = 0;
  fetchList();
};

const onPageChange = (from: number) => {
  applyPage(query, from);
  fetchList();
};

const onPageSizeChange = (size: number) => {
  applyPageSize(query, size);
  fetchList();
};

const onControl = async (item: MeetingListItem) => {
  if (actingId.value) return;
  const ending = item.status === "meeting";

  actingId.value = item.id;
  const summary = await countEndSummary(item);

  const details = ending
    ? [
        { label: "ครั้งที่ :", value: item.meetingNo },
        { label: "เวลาที่ใช้ :", value: formatDuration(item.meetingDate) },
        {
          label: "ผู้เข้าร่วม :",
          value: `${summary.present}/${summary.totalMembers} ท่าน`,
        },
        {
          label: "วาระที่พิจารณาแล้ว :",
          value: `${summary.considered}/${summary.totalTopics}`,
        },
        {
          label: "มติที่บันทึก :",
          value: `${summary.resolutionCount} เรื่อง`,
        },
      ]
    : [
        { label: "ครั้งที่ :", value: item.meetingNo },
        {
          label: "วันที่ประชุม :",
          value: `${formatDate(item.meetingDate, "Asia/Bangkok", "time")} น.`,
        },
        { label: "สถานที่ :", value: item.location },
        { label: "คณะ :", value: item.committee },
        { label: "ผู้เข้าร่วม :", value: `${item.attendees} ท่าน` },
        {
          label: "ระเบียบวาระ :",
          value:
            summary.agendaCount > 0 ? `${summary.agendaCount} เรื่อง` : "-",
        },
      ];

  const confirmed = await showAlertConfirmWithDetails({
    title: ending ? "จบการประชุม" : "เริ่มการประชุม",
    details,
    checkbox: ending
      ? { label: "ส่งสรุปการประชุม", defaultChecked: false }
      : undefined,
    confirmButtonText: ending ? "ยืนยันจบการประชุม" : "ยืนยันเริ่มการประชุม",
    cancelButtonText: "ยกเลิก",
  });
  if (!confirmed) {
    actingId.value = "";
    return;
  }

  try {
    const resp = ending
      ? await service.meeting.endMeeting(item.id)
      : await service.meeting.startMeeting(item.id);
    const { code, message } = resp as any;
    if (code != "200") {
      await showAlert({
        type: "warning",
        title:
          message ||
          (ending ? "จบการประชุมไม่สำเร็จ" : "เริ่มการประชุมไม่สำเร็จ"),
        isToast: true,
      });
      return;
    }

    const sendSummary =
      ending &&
      typeof confirmed === "object" &&
      confirmed.checkboxChecked === true;

    if (ending) {
      await showAlert({
        type: "success",
        title: "จบการประชุมแล้ว",
        text: sendSummary
          ? "ระบบจะจัดส่งสรุปตามการตั้งค่าของหลังบ้าน"
          : undefined,
        isToast: true,
      });
    } else {
      const nowLabel = new Date().toLocaleTimeString("th-TH", {
        timeZone: "Asia/Bangkok",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      await showAlert({
        type: "success",
        title: `เริ่มประชุมแล้ว ${nowLabel} น.`,
        isToast: true,
      });
    }
    await fetchList();
  } catch (err: any) {
    await showAlert({
      type: "warning",
      title: ending ? "จบการประชุมไม่สำเร็จ" : "เริ่มการประชุมไม่สำเร็จ",
      text: err?.message || "",
      isToast: true,
    });
  } finally {
    actingId.value = "";
  }
};

onMounted(async () => {
  await fetchCurrentSet();
  await fetchList();
});
</script>
