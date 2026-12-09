<template>
  <div
    class="meeting-form-agenda flex w-full items-start gap-5"
    :class="{ 'meeting-form-agenda--collapsed': navCollapsed }"
  >
    <aside
      class="meeting-form-agenda__nav flex w-[340px] max-w-[340px] shrink-0 flex-col gap-3 self-stretch border-r-[0.7px] border-[#afafaf] bg-white px-3 pb-5"
    >
      <div class="flex w-full items-center gap-3">
        <h3 class="m-0 min-w-0 flex-1 text-xl font-bold leading-tight text-[#1A1E24]">
          ระเบียบวาระ
        </h3>
        <button
          type="button"
          class="inline-flex size-8 shrink-0 items-center justify-center"
          :aria-label="navCollapsed ? 'ขยายเมนู' : 'ยุบเมนู'"
          @click="navCollapsed = !navCollapsed"
        >
          <img
            :src="panelCollapseIcon"
            alt=""
            class="size-8 transition-transform"
            :class="{ 'rotate-180': navCollapsed }"
          />
        </button>
      </div>

      <div
        v-if="!navCollapsed"
        class="flex min-h-0 flex-1 flex-col overflow-auto"
      >
        <div
          v-for="(agenda, index) in agendas"
          :key="agenda.key"
          class="flex flex-col items-start"
        >
          <button
            type="button"
            class="flex h-10 w-full items-center rounded px-3 py-2 text-left text-sm font-bold"
            :class="
              agenda.key === selectedAgendaKey
                ? 'bg-[#edecec] text-[#1A1E24]'
                : 'bg-transparent text-[#7c7c7c] hover:bg-[#fafafa]'
            "
            @click="selectAgenda(agenda.key)"
          >
            <span class="truncate">{{ agenda.label }}</span>
          </button>

          <template v-if="agenda.key === selectedAgendaKey">
            <button
              v-for="(topic, topicIndex) in agenda.topics"
              :key="topic.key"
              type="button"
              class="ml-3 flex h-10 w-[256px] max-w-[256px] items-center pl-3 text-left text-sm"
              :class="
                topic.key === selectedTopicKey
                  ? 'bg-[#f6f6f6] text-[#1A1E24]'
                  : 'rounded bg-white text-[#7c7c7c] hover:bg-[#fafafa]'
              "
              @click="selectTopic(agenda.key, topic.key)"
            >
              <span
                class="flex h-full min-w-0 flex-1 items-center border-l-2 py-1 pl-2.5 pr-1"
                :class="
                  topic.key === selectedTopicKey
                    ? 'border-[#1A1E24]'
                    : 'border-[#afafaf]'
                "
              >
                <span class="truncate">
                  เรื่องที่ {{ topicIndex + 1 }} {{ topic.title }}
                </span>
              </span>
            </button>

            <div class="mt-2.5 flex w-full justify-end">
              <button
                type="button"
                class="inline-flex h-8 items-center justify-center gap-2 rounded-md border-[0.7px] border-[#7c7c7c] bg-white px-4 text-sm font-bold text-[#0066da]"
                @click="onAddTopic(agenda.key)"
              >
                <UIcon name="i-lucide-plus" class="size-5" />
                เพิ่มเรื่อง
              </button>
            </div>
          </template>
        </div>

        <div class="mt-6 flex w-full justify-end">
          <button
            type="button"
            class="inline-flex h-8 items-center justify-center gap-2 rounded-md border-[0.7px] border-[#7c7c7c] bg-white px-4 text-sm font-bold text-[#0066da]"
            @click="openAddAgenda"
          >
            <UIcon name="i-lucide-plus" class="size-5" />
            เพิ่มระเบียบวาระ
          </button>
        </div>
      </div>
    </aside>

    <section class="meeting-form-agenda__detail min-w-0 flex-1">
      <div
        v-if="!selectedAgenda"
        class="flex min-h-[360px] items-center justify-center text-sm text-[#1A1E24]"
      >
        กรุณาเลือกระเบียบวาระ
      </div>

      <template v-else>
        <div class="mb-2.5 flex h-10 items-center justify-between gap-3 py-1">
          <h2 class="m-0 min-w-0 flex-1 text-xl font-bold leading-tight text-[#1A1E24]">
            {{ selectedAgenda.label || "ระเบียบวาระ" }}
          </h2>
          <UCButton
            type="delete"
            label="ลบระเบียบวาระ"
            icon="i-lucide-trash-2"
            @click="onDeleteAgenda"
          />
        </div>

        <div
          v-if="!selectedTopic"
          class="flex min-h-[320px] items-center justify-center text-sm text-[#1A1E24]"
        >
          กรุณาเพิ่มหรือเลือกเรื่อง
        </div>

        <div v-else class="overflow-hidden rounded-xl border border-[#afafaf]">
          <div
            class="flex h-[45px] items-center justify-between gap-3 rounded-t-xl border-b border-[#afafaf] bg-[#f9f9f9] px-4"
          >
            <span class="min-w-0 flex-1 truncate text-base font-bold text-[#1A1E24]">
              เรื่องที่ {{ selectedTopicIndex + 1 }}
            </span>
            <button
              type="button"
              class="inline-flex size-8 items-center justify-center"
              aria-label="ลบเรื่อง"
              @click="onDeleteTopic"
            >
              <img :src="trashRedIcon" alt="" class="size-8" />
            </button>
          </div>

          <div class="flex flex-col gap-5 p-5">
            <div class="grid max-w-[580px] grid-cols-1">
              <UCFormField label="ชื่อเรื่อง" name="topic_title" required>
                <UCInput
                  v-model="selectedTopic.title"
                  placeholder="กรอกชื่อเรื่อง"
                />
              </UCFormField>
            </div>

            <UCFormField
              label="สาระสำคัญ / รายละเอียด"
              name="topic_detail"
              required
            >
              <UCEditor
                v-model="selectedTopic.detail"
                placeholder="กรอกรายละเอียดเรื่อง"
              />
            </UCFormField>

            <UCUpload
              :key="`topic-files-${selectedTopic.key}-${uploadEpoch}`"
              title="ไฟล์ที่เกี่ยวข้อง"
              :currently-files="selectedTopic.files"
              multiple
              @callback="onTopicFilesUploaded"
            />
          </div>
        </div>
      </template>
    </section>

    <ModalLayout
      :open="addAgendaOpen"
      title="เพิ่มระเบียบวาระ"
      panel-class="max-w-[800px]"
      @close="closeAddAgenda"
    >
      <div class="flex flex-col gap-4">
        <UCFormField label="ระเบียบวาระ" name="agenda_type" required>
          <UCSelectInput
            v-model="newAgendaTypeId"
            :items="agendaTypeItems"
            :loading="loadingTypes"
            ignore-filter
            placeholder="เลือกระเบียบวาระ"
            @update:search="emit('search-types', $event)"
          />
        </UCFormField>
      </div>

      <template #footer>
        <UCButton type="outline" label="ยกเลิก" @click="closeAddAgenda" />
        <UCButton
          type="primary"
          label="บันทึก"
          :disabled="!newAgendaTypeId"
          @click="onConfirmAddAgenda"
        />
      </template>
    </ModalLayout>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type {
  MeetingAgendaDraft,
  MeetingAgendaType,
} from "#shared/types/meeting";
import type { UploadedFile } from "#shared/types/file";
import type { UCSelectItem } from "#shared/types/select";
import { mergeUploadedIntoCurrently } from "~/utils/file/helper";
import panelCollapseIcon from "~/assets/icon/meeting/panel-collapse.svg";
import trashRedIcon from "~/assets/icon/meeting/trash-red.svg";

const agendas = defineModel<MeetingAgendaDraft[]>("agendas", {
  required: true,
});

const props = withDefaults(
  defineProps<{
    agendaTypes?: MeetingAgendaType[];
    loadingTypes?: boolean;
  }>(),
  {
    agendaTypes: () => [],
    loadingTypes: false,
  },
);

const emit = defineEmits<{
  (e: "search-types", value: string): void;
}>();

const selectedAgendaKey = ref<string | null>(null);
const selectedTopicKey = ref<string | null>(null);
const navCollapsed = ref(false);
const uploadEpoch = ref(0);

const onTopicFilesUploaded = (uploaded: UploadedFile[]) => {
  const topic = selectedTopic.value;
  if (!topic) return;
  mergeUploadedIntoCurrently(topic.files, uploaded);
  uploadEpoch.value += 1;
};

const selectedAgenda = computed(
  () => agendas.value.find((a) => a.key === selectedAgendaKey.value) ?? null,
);

const selectedTopic = computed(() => {
  const agenda = selectedAgenda.value;
  if (!agenda) return null;
  return agenda.topics.find((t) => t.key === selectedTopicKey.value) ?? null;
});

const selectedTopicIndex = computed(() => {
  const agenda = selectedAgenda.value;
  if (!agenda || !selectedTopicKey.value) return 0;
  const index = agenda.topics.findIndex(
    (t) => t.key === selectedTopicKey.value,
  );
  return index >= 0 ? index : 0;
});

const selectAgenda = (agendaKey: string) => {
  selectedAgendaKey.value = agendaKey;
  const first = agendas.value.find((a) => a.key === agendaKey)?.topics[0];
  selectedTopicKey.value = first?.key ?? null;
};

const selectTopic = (agendaKey: string, topicKey: string) => {
  selectedAgendaKey.value = agendaKey;
  selectedTopicKey.value = topicKey;
};

const typeName = (id: string) =>
  props.agendaTypes.find((t) => t.id === id)?.name ?? "";

const buildLabel = (agenda: MeetingAgendaDraft, no: number) => {
  const name =
    agenda.agendaName?.trim() ||
    typeName(agenda.meetingAgendaTypeId) ||
    agenda.label?.replace(/^ระเบียบวาระที่\s*\d+\s*/, "") ||
    "";
  return `ระเบียบวาระที่ ${no} ${name}`.trim();
};

const renumber = (rows: MeetingAgendaDraft[]) =>
  rows.map((agenda, index) => ({
    ...agenda,
    label: buildLabel(agenda, index + 1),
  }));

const addAgendaOpen = ref(false);
const newAgendaTypeId = ref<string | undefined>(undefined);

const agendaTypeItems = computed<UCSelectItem[]>(() =>
  props.agendaTypes.map((t) => ({ value: t.id, label: t.name })),
);

const openAddAgenda = () => {
  newAgendaTypeId.value = undefined;
  addAgendaOpen.value = true;
};

const closeAddAgenda = () => {
  addAgendaOpen.value = false;
};

const onConfirmAddAgenda = () => {
  const typeId = newAgendaTypeId.value;
  if (!typeId) return;
  const name = typeName(typeId);
  const agendaKey = createDraftKey();
  agendas.value = renumber([
    ...agendas.value,
    {
      key: agendaKey,
      label: "",
      meetingAgendaTypeId: typeId,
      agendaName: name,
      topics: [],
    },
  ]);
  selectedAgendaKey.value = agendaKey;
  selectedTopicKey.value = null;
  addAgendaOpen.value = false;
};

const onAddTopic = (agendaKey: string) => {
  const agenda = agendas.value.find((a) => a.key === agendaKey);
  if (!agenda) return;
  const topicKey = createDraftKey();
  agenda.topics.push({
    key: topicKey,
    title: "",
    detail: "",
    files: [],
  });
  selectedAgendaKey.value = agendaKey;
  selectedTopicKey.value = topicKey;
};

const onDeleteAgenda = () => {
  if (!selectedAgendaKey.value) return;
  agendas.value = renumber(
    agendas.value.filter((a) => a.key !== selectedAgendaKey.value),
  );
};

const onDeleteTopic = () => {
  const agenda = selectedAgenda.value;
  if (!agenda || !selectedTopicKey.value) return;
  agenda.topics = agenda.topics.filter(
    (t) => t.key !== selectedTopicKey.value,
  );
  selectedTopicKey.value = agenda.topics[0]?.key ?? null;
};

watch(
  agendas,
  (rows) => {
    if (!rows.length) {
      selectedAgendaKey.value = null;
      selectedTopicKey.value = null;
      return;
    }
    if (
      !selectedAgendaKey.value ||
      !rows.some((r) => r.key === selectedAgendaKey.value)
    ) {
      selectAgenda(rows[0]!.key);
    }
  },
  { immediate: true, deep: true },
);
</script>

<style scoped>
.meeting-form-agenda--collapsed .meeting-form-agenda__nav {
  width: 56px;
  max-width: 56px;
  padding-inline: 8px;
}

.meeting-form-agenda--collapsed .meeting-form-agenda__nav h3 {
  display: none;
}

@media (max-width: 960px) {
  .meeting-form-agenda {
    flex-direction: column;
  }

  .meeting-form-agenda__nav {
    width: 100% !important;
    max-width: none !important;
    border-right: 0;
    border-bottom: 0.7px solid #afafaf;
  }
}
</style>
