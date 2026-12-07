<template>
  <UCSkeletonHistoryDetail v-if="!detail && !loadFailed" />
  <div v-else-if="detail" class="space-y-4">
    <UCBreadcrumb :items="breadcrumb" />

    <UCPageHeader :title="topicTitle" />

    <div class="flex justify-between pb-4">
      <span class="text-xl font-bold">
        {{ selectedTab == "old" ? "ก่อนแก้ไข" : "หลังแก้ไข" }}
      </span>
      <UCCardHistorySwitch
        v-model:is-switch="selectedTab"
        main-title="ก่อนแก้ไข"
        sub-title="หลังแก้ไข"
      />
    </div>

    <UCDescriptionList :items="metaItems" />
    <UCDescriptionList :items="editItems" />

    <UCCard :title="topicTitle" class="mx-auto max-w-5xl">
      <div class="space-y-4">
        <UCCard title="สาระสำคัญ / รายละเอียด" accordion>
          <div
            class="overflow-x-auto break-words text-sm leading-6"
            v-html="sanitizedDetail"
          />
        </UCCard>

        <UCUpload
          title="ไฟล์ที่เกี่ยวข้อง"
          :currently-files="current.files"
          disabled
          multiple
        />

        <div class="space-y-2">
          <p class="text-sm">บันทึกมติที่ประชุม ของ{{ topicTitle }}</p>
          <div
            class="min-h-20 break-words rounded-md border p-3 text-sm"
            :class="resolutionClass"
          >
            {{ current.resolution }}
          </div>
        </div>
      </div>
    </UCCard>
  </div>
</template>

<script setup lang="ts">
import type { CurrentlyFile } from "#shared/types/file";
import type { ApiResponse } from "#shared/types/api";
import type { TopicHistoryDetail } from "#shared/types/meeting";
import DOMPurify from "dompurify";
import service from "~/service";
import { formatDate } from "~/utils/format/date";

const route = useRoute();
const detail = ref<TopicHistoryDetail>();
const loadFailed = ref(false);

const getInfo = async () => {
  const id = String(route.params.id);
  const log = String(route.query.log);
  detail.value = undefined;
  loadFailed.value = false;
  selectedTab.value = "old";
  try {
    const resp = (await service.meeting.getTopicHistoryDetail(
      id,
      log,
    )) as ApiResponse<TopicHistoryDetail>;
    if (id !== String(route.params.id) || log !== String(route.query.log))
      return;
    detail.value = resp.data;
  } catch (err) {
    if (id !== String(route.params.id) || log !== String(route.query.log))
      return;
    loadFailed.value = true;
    showFetchError(err);
  }
};

onMounted(() =>
  watch(() => [route.params.id, route.query.log], getInfo, { immediate: true }),
);

const topicTitle = computed(() => {
  const t = detail.value?.topic;
  return t ? `เรื่องที่ ${t.topic_no} ${t.title}` : "";
});

const breadcrumb = computed(() => [
  { label: "ประวัติการแก้ไข", to: "/reports/history" },
  { label: topicTitle.value },
]);

const metaItems = computed(() => {
  const m = detail.value?.topic.meeting;
  const a = detail.value?.topic.agenda;
  if (!m || !a) return [];
  return [
    {
      label: "วันที่ประชุม",
      value: `${formatDate(m.start_at)}  ${formatDate(m.start_at, "time")}${m.end_at ? ` - ${formatDate(m.end_at, "time")}` : ""}`,
    },
    { label: "คณะ", value: m.meeting_committee.name },
    { label: "สถานที่", value: m.location },
    {
      label: "ระเบียบวาระ",
      value: `ระเบียบวาระที่ ${a.agenda_no} ${a.agenda_type_name}`,
    },
  ];
});

const editItems = computed(() => [
  {
    label: "วันที่แก้ไข",
    value: detail.value ? formatDate(detail.value.created_at, "th_dmy") : "",
  },
  {
    label: "เจ้าหน้าที่ผู้ดำเนินการแก้ไข",
    value: detail.value?.user_full_name ?? "",
  },
  { label: "หมายเหตุ", value: detail.value?.remark ?? "-" },
]);

const files = computed<CurrentlyFile[]>(() =>
  (detail.value?.topic.files ?? []).map((f) => ({
    id: f.id,
    url: f.url,
    file_names: f.file_names,
    file_types: f.file_types,
    convert_size: f.convert_size,
  })),
);

const selectedTab = ref<"old" | "new">("old");
const current = computed(() => ({
  detail: detail.value?.topic.detail ?? "",
  resolution: detail.value?.[selectedTab.value].resolution_note ?? "",
  files: files.value,
}));
const sanitizedDetail = computed(() => DOMPurify.sanitize(current.value.detail));
const resolutionClass = computed(() => {
  if (!detail.value) return "";
  if (detail.value.old.resolution_note === detail.value.new.resolution_note)
    return "";
  return selectedTab.value == "old"
    ? "border-[#FF3838] bg-[#FFF4F4] text-[#FF3838]"
    : "border-[#0066DA] text-grayText";
});
</script>
