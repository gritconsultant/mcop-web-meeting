import type {
  MeetingListQuery,
  QueryAgendaTypes,
  QueryMeetingCommitteeMembers,
  QueryMeetingCommittees,
  QueryMeetingSets,
  QueryTopicHistory,
} from "#shared/types/meeting";
import { client } from "./httpClient";

export const getMeetings = (query: MeetingListQuery) => {
  return client({
    url: "/meeting/meetings",
    method: "GET",
    params: {
      ...query,
    },
  });
};

export const getMeeting = (id: string) => {
  return client({
    url: `/meeting/meetings/${id}`,
    method: "GET",
  });
};

export const createMeeting = (payload: Record<string, unknown>) => {
  return client({
    url: "/meeting/meetings",
    method: "POST",
    data: payload,
  });
};

export const updateMeeting = (id: string, payload: Record<string, unknown>) => {
  return client({
    url: `/meeting/meetings/${id}`,
    method: "PATCH",
    data: payload,
  });
};

export const startMeeting = (id: string) => {
  return client({
    url: `/meeting/meetings/${id}/start`,
    method: "POST",
  });
};

export const endMeeting = (id: string) => {
  return client({
    url: `/meeting/meetings/${id}/end`,
    method: "POST",
  });
};

export const getMeetingMembers = (id: string) => {
  return client({
    url: `/meeting/meetings/${id}/members`,
    method: "GET",
  });
};

export const getCommittees = (query: QueryMeetingCommittees) => {
  return client({
    url: "/hrm/meeting-committees",
    method: "GET",
    params: {
      ...query,
    },
  });
};

export const getCommitteeMembers = (query: QueryMeetingCommitteeMembers) => {
  return client({
    url: "/hrm/meeting-committee-members",
    method: "GET",
    params: {
      ...query,
    },
  });
};

export const getCommitteeSets = (query: QueryMeetingSets) => {
  return client({
    url: "/hrm/meeting-sets",
    method: "GET",
    params: {
      ...query,
    },
  });
};

export const getAgendaTypes = (query: QueryAgendaTypes) => {
  return client({
    url: "/meeting/agenda-types",
    method: "GET",
    params: {
      ...query,
    },
  });
};

export const getMeetingGuests = (id: string) => {
  return client({
    url: `/meeting/meetings/${id}/guests`,
    method: "GET",
  });
};

export const getTopicHistory = (query: QueryTopicHistory) => {
  return client({
    url: "/meeting/meeting-topics/history",
    method: "GET",
    params: {
      ...query,
    },
  });
};

export const getTopicHistoryDetail = (id: string, changeLogId: string) => {
  return client({
    url: `/meeting/meeting-topics/${encodeURIComponent(id)}/history/${encodeURIComponent(changeLogId)}`,
    method: "GET",
  });
};
