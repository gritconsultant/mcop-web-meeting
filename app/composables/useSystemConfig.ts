import { getSystemConfig } from "~/service/setting/system/systemConfig.service";

const STORAGE_KEY = "mcop_system_config";

const getCachedConfig = () => {
  if (typeof window !== "undefined") {
    try {
      const cached = sessionStorage.getItem(STORAGE_KEY);
      if (cached) return JSON.parse(cached);
    } catch {}
  }
  return null;
};

const systemConfigState = ref<any>(getCachedConfig());
const isLoading = ref(false);
let watchInitialized = false;

export const useSystemConfig = () => {
  const { isLoggedIn, accessToken } = useSession();
  const runtimeConfig = useRuntimeConfig();
  let ssrHostname = "";
  if (typeof window === "undefined") {
    try {
      ssrHostname = useRequestURL().hostname.toLowerCase();
    } catch {}
  }

  const getAccessToken = () => accessToken.value || "";

  const fetchConfig = async (force = false) => {
    if (systemConfigState.value && !force && !isLoading.value)
      return systemConfigState.value;
    if (isLoading.value) return;
    if (!getAccessToken()) return;

    isLoading.value = true;
    try {
      const res: any = await getSystemConfig();
      if (res?.data) {
        systemConfigState.value = res.data;
        if (typeof window !== "undefined") {
          try {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify(res.data));
          } catch {}
        }
      }
    } catch (err) {
      console.error("Failed to fetch system-config:", err);
    } finally {
      isLoading.value = false;
    }
    return systemConfigState.value;
  };

  if (import.meta.client && !watchInitialized) {
    watchInitialized = true;
    watch(
      isLoggedIn,
      (loggedIn) => {
        if (loggedIn) {
          if (!systemConfigState.value && !isLoading.value) {
            fetchConfig();
          }
        } else {
          systemConfigState.value = null;
          try {
            sessionStorage.removeItem(STORAGE_KEY);
          } catch {}
        }
      },
      { immediate: true },
    );

    try {
      const route = useRoute();
      watch(
        () => route.path,
        () => {
          if (getAccessToken() && !systemConfigState.value && !isLoading.value) {
            fetchConfig();
          }
        },
      );
    } catch {}
  }

  const deploymentSlug = computed<string>(() => {
    const slug = String(systemConfigState.value?.deployment_slug || "")
      .toLowerCase()
      .trim();

    const name = String(
      systemConfigState.value?.name_th || systemConfigState.value?.name || "",
    );
    const nameAbb = String(
      systemConfigState.value?.name_abb_th ||
        systemConfigState.value?.name_abb ||
        "",
    );
    const nameEn = String(systemConfigState.value?.name_en || "");
    const nameAbbEn = String(systemConfigState.value?.name_abb_en || "");
    const orgNameText = `${name} ${nameAbb} ${nameEn} ${nameAbbEn}`.toLowerCase();

    const hostname =
      typeof window !== "undefined"
        ? window.location.hostname.toLowerCase()
        : ssrHostname;

    const webApi = String(
      (runtimeConfig?.public as any)?.WEB_API ||
        (runtimeConfig?.public as any)?.apiBase ||
        "",
    ).toLowerCase();

    const isFscpFromApi =
      slug.includes("fscp") ||
      orgNameText.includes("ชุมนุม") ||
      orgNameText.includes("fscp") ||
      orgNameText.includes("federation");

    const isFscpFromUrl =
      hostname.includes("fscp") ||
      hostname.includes("mig") ||
      webApi.includes("fscp") ||
      webApi.includes("mig");

    if (isFscpFromApi || isFscpFromUrl) return "fscp";

    const isSctpFromApi =
      slug.includes("sctp") ||
      orgNameText.includes("สหกรณ์") ||
      orgNameText.includes("sctp");

    const isSctpFromUrl =
      hostname.includes("sctp") ||
      hostname.includes("uat") ||
      webApi.includes("sctp") ||
      webApi.includes("uat");

    if (isSctpFromApi || isSctpFromUrl) return "sctp";

    return "";
  });

  const isFscp = computed(() =>
    deploymentSlug.value.toLowerCase().includes("fscp"),
  );
  const isSctp = computed(() =>
    deploymentSlug.value.toLowerCase().includes("sctp"),
  );

  const orgName = computed(() => {
    const apiName = String(
      systemConfigState.value?.name_th || systemConfigState.value?.name || "",
    ).trim();
    if (apiName) return apiName;
    return isFscp.value
      ? "ชุมนุมสหกรณ์ออมทรัพย์ตำรวจแห่งชาติ จำกัด"
      : "สหกรณ์ออมทรัพย์ตำรวจแห่งชาติ จำกัด";
  });

  const orgNameShort = computed(() =>
    orgName.value.replace(/\s*จำกัด\s*$/, "").trim(),
  );

  const orgNameAbbTh = computed(() => {
    const apiAbbTh = String(
      systemConfigState.value?.name_abb_th ||
        systemConfigState.value?.name_abb ||
        "",
    ).trim();
    if (apiAbbTh) return apiAbbTh;
    return isFscp.value ? "ชสอ.ตร." : "สอ.ตร.";
  });

  const orgNameEn = computed(() => {
    const apiNameEn = String(systemConfigState.value?.name_en || "").trim();
    if (apiNameEn) return apiNameEn;
    return isFscp.value
      ? "The Federation of Savings and Credit Cooperatives Royal Thai Police Headquarters Limited"
      : "The Savings and Credit Cooperative of Royal Thai Police Headquarters Limited";
  });

  const orgNameAbbEn = computed(() => {
    const apiAbbEn = String(systemConfigState.value?.name_abb_en || "").trim();
    if (apiAbbEn) return apiAbbEn;
    return isFscp.value ? "FSCP" : "SCTP";
  });

  const orgTypeLabel = computed(() =>
    isFscp.value ? "ชุมนุมสหกรณ์" : "สหกรณ์",
  );

  return {
    systemConfig: systemConfigState,
    deploymentSlug,
    isFscp,
    isSctp,
    orgName,
    orgNameShort,
    orgNameAbbTh,
    orgNameEn,
    orgNameAbbEn,
    orgTypeLabel,
    fetchConfig,
  };
};
