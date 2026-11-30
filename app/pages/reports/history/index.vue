<template>
  <div class="flex flex-col gap-5">
    <UCForm
      :state="form"
      class="flex flex-wrap items-end gap-4"
      @submit="onSearch"
    >
      <UCFormField label="ครั้งที่" name="meetingNo" class="w-64">
        <UCInput v-model="form.meetingNo" placeholder="กรอกครั้งที่" />
      </UCFormField>
      <UCFormField label="คณะ" name="committee" class="w-64">
        <UCSelectInput
          v-model="form.committee"
          :items="committeeItems"
          :loading="loadingCommittees"
          placeholder="เลือกคณะ"
          clearable
        />
      </UCFormField>
      <UCButton type="search" label="ค้นหา" button-type="submit" />
    </UCForm>

    <UCDataTable
      :items="items"
      :loading="loading"
      :pagination="pagination"
      show-pagination
      :page-sizes="[5, 10, 20]"
      @page-change="onPageChange"
      @page-size-change="onPageSizeChange"
    >
      <template #header>
        <tr>
          <th>ลำดับ</th>
          <th>วันที่แก้ไข</th>
          <th>ครั้งที่</th>
          <th class="is-left">คณะ</th>
          <th class="is-left">ระเบียบวาระ</th>
          <th class="is-left">มติ</th>
          <th class="is-left">เจ้าหน้าที่ผู้ดำเนินการแก้ไข</th>
          <th class="is-left">หมายเหตุ</th>
          <th />
        </tr>
      </template>
      <template #body="{ items }">
        <tr v-for="(item, i) in items" :key="item.id">
          <td>{{ seqNum(pagination, i) }}</td>
          <td>{{ formatDate(item.created_at) }}</td>
          <td>
            {{ item.topic?.meeting?.meeting_no }}/{{
              item.topic?.meeting?.meeting_set?.year
            }}
          </td>
          <td class="is-left">
            {{ item.topic?.meeting?.meeting_committee?.name }}
          </td>
          <td class="is-left">
            ระเบียบวาระที่ {{ item.topic?.agenda?.agenda_no }}
            {{ item.topic?.agenda?.agenda_type_name }}
          </td>
          <td class="is-left">
            เรื่องที่ {{ item.topic?.topic_no }} {{ item.topic?.title }}
          </td>
          <td class="is-left">{{ item.user_full_name }}</td>
          <td class="is-left">{{ item.remark }}</td>
          <td>
            <UCActionGroup>
              <UCActionButton
                action="next"
                filled
                @click="
                  navigateTo(
                    `/reports/history/${item.topic?.id ?? item.auditable_id}?log=${item.id}`,
                  )
                "
              />
            </UCActionGroup>
          </td>
        </tr>
      </template>
    </UCDataTable>
  </div>
</template>

<script setup lang="ts">
import type {
  QueryTopicHistory,
  TopicHistoryItem,
  TopicHistoryResponse,
} from "#shared/types/meeting";
import type { UCSelectItem } from "#shared/types/select";
import service from "~/service";
import { formatDate } from "~/utils/format/date";
import { seqNum } from "~/utils/table/seqNum";

const form = reactive({
  meetingNo: "",
  committee: undefined as string | undefined,
});

const query = reactive<QueryTopicHistory>({
  from: 0,
  size: 10,
  search: undefined,
  meeting_no: undefined,
  meeting_committee_id: undefined,
  sort_by: "created_at",
  order_by: "desc",
});
const { pagination, setPagination, applyPage, applyPageSize } =
  usePagination(10);

const items = ref<TopicHistoryItem[]>([]);
const loading = ref(false);
const getList = async () => {
  loading.value = true;
  try {
    const resp = (await service.meeting.getTopicHistory({
      ...query,
    })) as TopicHistoryResponse;
    items.value = resp.data ?? [];
    if (resp.paginate) setPagination(resp.paginate);
  } catch (err) {
    showFetchError(err);
  } finally {
    loading.value = false;
  }
};

const onSearch = () => {
  query.meeting_no = form.meetingNo.trim() || undefined;
  query.meeting_committee_id = form.committee || undefined;
  applyPage(query, 0);
  getList();
};
const onPageChange = (from: number) => {
  applyPage(query, from);
  getList();
};
const onPageSizeChange = (size: number) => {
  applyPageSize(query, size);
  getList();
};

const committeeItems = ref<UCSelectItem[]>([]);
const loadingCommittees = ref(false);
const fetchCommittees = async () => {
  loadingCommittees.value = true;
  try {
    const resp = (await service.meeting.getCommittees({
      from: 0,
      size: 99,
    })) as {
      data?: { id: string; name: string }[];
    };
    committeeItems.value = (resp.data ?? []).map((c) => ({
      value: c.id,
      label: c.name,
    }));
  } catch (err) {
    showFetchError(err);
  } finally {
    loadingCommittees.value = false;
  }
};

onMounted(() => {
  fetchCommittees();
  getList();
});
</script>
