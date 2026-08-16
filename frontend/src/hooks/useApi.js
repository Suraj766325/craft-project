import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "../services/api.js";

export const useApi = (url, options = {}) => {
  const [data, setData] = useState(options.initialData || null);
  const [loading, setLoading] = useState(Boolean(url));
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!url) return null;
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(url);
      setData(response.data.data);
      return response.data.data;
    } catch (err) {
      setError(err);
      if (options.toast !== false) toast.error(err.response?.data?.message || "Unable to load data");
      return null;
    } finally {
      setLoading(false);
    }
  }, [url, options.toast]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, reload: load };
};
