<template>
  <div class="meeting-list-page">
    <div class="meeting-list-page__card">
      <div class="meeting-list-page__title">ระเบียบการประชุม</div>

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

        <div class="meeting-list-filter__trailing">
          <button
            type="button"
            class="meeting-list-filter__add"
            @click="onAddMeeting"
          >
            <img
              :src="addIcon"
              alt=""
              class="meeting-list-filter__add-icon"
              width="24"
              height="24"
            />
            <span>เพิ่มวาระการประชุม</span>
          </button>
        </div>
      </div>

      <MeetingListTable
        :items="items"
        :loading="loading"
        :pagination="pagination"
        :page-sizes="[5, 10, 20, 30]"
        @page-change="onPageChange"
        @page-size-change="onPageSizeChange"
        @view="onView"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from "vue";
import type {
  MeetingListFilters,
  MeetingListItem,
  MeetingListQuery,
  MeetingStatus,
} from "#shared/types/meeting";
import { MEETING_STATUS_LABEL } from "#shared/types/meeting";
import { usePagination } from "~/composables/usePagination";
import service from "~/service";
import addIcon from "~/assets/icon/meeting/add-plus.svg";

const STATUSES = new Set<MeetingStatus>([
  "draft",
  "waiting",
  "meeting",
  "in_progress",
  "ended",
  "completed",
]);

const EDITABLE_STATUSES = new Set<MeetingStatus>(["draft", "waiting"]);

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
    canEdit: EDITABLE_STATUSES.has(status),
    topicCount: e?.topic_count ?? 0,
    approvedTopicCount: e?.approved_topic_count ?? 0,
  };
};

const parseMeetingNo = (raw: string): number | undefined => {
  const head = raw.trim().split("/")[0]?.trim() ?? "";
  if (!head) return undefined;
  const n = Number(head);
  return Number.isInteger(n) && n >= 1 ? n : undefined;
};

const query = reactive<MeetingListQuery>({
  from: 0,
  size: 10,
  sort_by: "start_at",
  order_by: "desc",
  meeting_no: undefined,
  meeting_date: undefined,
  location: undefined,
});

const { pagination, setPagination, applyPage, applyPageSize } = usePagination(
  query.size,
);

const loading = ref(true);
const filters = ref<MeetingListFilters>({
  meetingNo: "",
  meetingDate: undefined,
  location: "",
});
const items = ref<MeetingListItem[]>([]);

const syncFiltersToQuery = () => {
  query.meeting_no = parseMeetingNo(filters.value.meetingNo);
  const meetingDate = filters.value.meetingDate?.trim();
  query.meeting_date = meetingDate ? meetingDate.slice(0, 10) : undefined;
  const location = filters.value.location.trim();
  query.location = location || undefined;
};

const fetchList = async () => {
  loading.value = true;
  syncFiltersToQuery();

  try {
    const resp = await service.meeting.getMeetings({ ...query });
    const { data, code, paginate } = resp as any;
    if (code == "200") {
      const rows = Array.isArray(data) ? data : [];
      items.value = rows.map((e: any) => mapRow(e));
    } else {
      items.value = [];
    }
    setPagination(paginate ?? { from: 0, size: query.size, total: 0 });
  } catch (err: any) {
    items.value = [];
    setPagination({ from: 0, size: query.size, total: 0 });
    showAlert({
      type: "warning",
      title: (err && "ดึงข้อมูลไม่สำเร็จ") || "",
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

const onAddMeeting = () => {
  navigateTo("/meetings/new");
};

const onView = (item: MeetingListItem) => {
  navigateTo(`/meetings/${item.id}`);
};

onMounted(() => {
  fetchList();
});
</script>
