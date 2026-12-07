<template>
  <UPopover :content="{ align: 'end', sideOffset: 8 }">
    <UCIconButton
      icon="i-lucide-bell"
      label="การแจ้งเตือน"
      :size="size"
      :tone="tone"
    />

    <template #content>
      <div
        class="w-[400px] max-w-[calc(100vw-1rem)] rounded-lg bg-white shadow-lg ring-1 ring-black/5"
      >
        <div
          class="flex items-center justify-between mx-3 border-b-[0.7px] border-neutral-200 px-1 py-3"
        >
          <h3 class="text-sm font-bold text-[#1A1E24]">แจ้งเตือน</h3>
          <button
            v-if="items.length"
            type="button"
            class="text-xs font-bold text-blue-700 hover:underline"
            @click="markAllRead"
          >
            อ่านทั้งหมด
          </button>
        </div>

        <div v-if="!items.length" class="px-4 py-10 text-center">
          <UIcon
            name="i-lucide-bell-off"
            class="mx-auto size-8 text-neutral-300"
          />
          <p class="mt-3 text-sm font-medium text-neutral-600">
            ยังไม่มีการแจ้งเตือน
          </p>
          <p class="mt-1 text-xs text-neutral-400">
            เมื่อมีรายการใหม่ จะแสดงที่นี่
          </p>
        </div>

        <ul v-else class="max-h-96 space-y-2 overflow-y-auto p-3">
          <li
            v-for="item in items"
            :key="item.id"
            class="flex flex-col gap-2.5 rounded-[6px] border border-[#EDECEC] bg-white px-3 py-3"
          >
            <div class="flex items-center justify-between gap-2">
              <div class="flex min-w-0 items-center gap-2">
                <img :src="memberIcon" alt="" class="size-6 shrink-0" />
                <span
                  class="truncate text-[14px] font-bold leading-normal text-[#811919]"
                  >{{ item.title }}</span
                >
              </div>
              <span class="shrink-0 text-sm text-[#7C7C7C]">{{
                item.time
              }}</span>
            </div>
            <div class="flex items-center justify-between gap-2">
              <p class="min-w-0 break-words text-sm text-[#222]">
                {{ item.meeting }}
              </p>
              <UCStatusBadge
                class="shrink-0 whitespace-nowrap"
                :status="STATUS[item.status].tone"
                :label="STATUS[item.status].label"
              />
            </div>
            <p class="text-sm text-[#7C7C7C]">{{ item.description }}</p>
          </li>
        </ul>

        <div class="px-3 pb-3">
          <button
            type="button"
            class="w-full rounded-[6px] border-[0.7px] border-[#7C7C7C] bg-white py-2 text-sm font-bold text-blue-700 transition hover:bg-neutral-50"
          >
            ดูทั้งหมด
          </button>
        </div>
      </div>
    </template>
  </UPopover>
</template>

<script setup lang="ts">
import memberIcon from "~/assets/icon/notification/member.svg";
import type { StatusTone } from "#shared/types/status";

interface NotificationItem {
  id: string;
  title: string;
  meeting: string;
  description: string;
  time: string;
  status: "success" | "failed";
  read: boolean;
}

const STATUS = {
  success: { tone: "approved", label: "สำเร็จ" },
  failed: { tone: "rejected", label: "ไม่สำเร็จ" },
} as const satisfies Record<
  NotificationItem["status"],
  { tone: StatusTone; label: string }
>;

withDefaults(
  defineProps<{
    size?: "sm" | "md" | "lg";
    tone?: "light" | "dark" | "muted";
  }>(),
  { size: "md", tone: "light" },
);

const items = ref<NotificationItem[]>([
  {
    id: "1",
    title: "แจ้งเตือนการประชุม",
    meeting: "การประชุมครั้งที่ 7/2568",
    description: "ส่งแจ้งเตือนผ่านทางอีเมลไม่สำเร็จ",
    time: "25/08/2568 16:20",
    status: "failed",
    read: false,
  },
  {
    id: "2",
    title: "แจ้งเตือนการประชุม",
    meeting: "การประชุมครั้งที่ 7/2568",
    description: "ส่งแจ้งเตือนผ่านทาง SMS และ Line สำเร็จ",
    time: "25/08/2568 16:20",
    status: "success",
    read: false,
  },
]);

const markAllRead = () => items.value.forEach((i) => (i.read = true));
</script>
