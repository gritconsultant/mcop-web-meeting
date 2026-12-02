import { client } from "~/service/httpClient";

export const getSystemConfig = () => {
  return client({
    url: "/member/system/system-config",
    method: "GET",
  });
};
