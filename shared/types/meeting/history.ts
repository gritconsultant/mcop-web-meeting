import type { PaginateSlice } from "../pagination";
import type { Query } from "../query";
import type { MeetingCommitteeRef, MeetingSetRef } from "./committee";

export interface TopicHistoryItem {
  id: string;
  action: string;
  user_type: string;
  user_id: string;
  user_full_name: string;
  auditable_type: string;
  auditable_id: string;
  version: number;
  remark: string | null;
  created_at: string;
  updated_at: string;
  topic: {
    id: string;
    topic_no: number;
    title: string;
    agenda: {
      id: string;
      agenda_no: number;
      agenda_type: string;
      agenda_type_name: string;
      agenda_title: string | null;
    };
    meeting: {
      id: string;
      meeting_no: number;
      start_at: string;
      meeting_committee: MeetingCommitteeRef;
      meeting_set: MeetingSetRef;
    };
  };
}

export interface QueryTopicHistory extends Query {
  meeting_no?: string;
  meeting_committee_id?: string;
}

export interface TopicHistoryResponse {
  data?: TopicHistoryItem[];
  paginate?: PaginateSlice;
}

export interface TopicHistorySnapshot {
  resolution_note: string | null;
  resolution_type: string | null;
  resolution_type_name: string | null;
  resolution_target: { id: string } | null;
  is_effective: boolean;
}

export interface TopicHistoryDetail extends Omit<TopicHistoryItem, "topic"> {
  old: TopicHistorySnapshot;
  new: TopicHistorySnapshot;
  topic: Omit<TopicHistoryItem["topic"], "meeting" | "agenda"> & {
    agenda: {
      id: string;
      agenda_no: number;
      meeting_agenda_type_id: string;
      agenda_name: string;
    };
    detail: string | null;
    files: {
      id: string;
      url: string;
      file_names: string;
      file_types: string;
      size: number;
      convert_size: string;
    }[];
    meeting: TopicHistoryItem["topic"]["meeting"] & {
      end_at: string | null;
      location: string;
    };
  };
}
