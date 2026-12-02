export type MeetingStatus =
  | "draft"
  | "waiting"
  | "meeting"
  | "in_progress"
  | "ended"
  | "completed";

export const MEETING_STATUS_LABEL: Record<MeetingStatus, string> = {
  draft: "ฉบับร่าง",
  waiting: "รอประชุม",
  meeting: "กำลังประชุม",
  in_progress: "รอดำเนินการ",
  ended: "จบการประชุม",
  completed: "เสร็จสิ้น",
};

export type MeetingListStatus = MeetingStatus;

export const MEETING_LIST_STATUS_LABEL = MEETING_STATUS_LABEL;
