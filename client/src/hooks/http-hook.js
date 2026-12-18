import { useCallback, useEffect, useRef, useState } from "react";

export const useHttpClient = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState();
  const [totalCount, setTotalCount] = useState();

  const activeHttpRequest = useRef([]);

  const execute = useCallback(async (requestFn) => {
    setIsLoading(true);
    const httpAbortController = new AbortController();
    activeHttpRequest.current.push(httpAbortController);

    try {
      const result = await requestFn(httpAbortController.signal);
      activeHttpRequest.current = activeHttpRequest.current.filter(
        (reqController) => reqController !== httpAbortController
      );

      setIsLoading(false);
      return result;
    } catch (e) {
      activeHttpRequest.current = activeHttpRequest.current.filter(
        (reqController) => reqController !== httpAbortController
      );
      setError(e.message);
      setIsLoading(false);
      throw e;
    }
  }, []);

  const sendRequest = useCallback(
    async (url, method = "GET", body = null, headers = {}) => {
      setIsLoading(true);

      const httpAbortController = new AbortController();
      activeHttpRequest.current.push(httpAbortController);

      try {
        const response = await fetch(url, {
          method,
          body,
          headers,
          signal: httpAbortController.signal,
        });

        setTotalCount(response.headers.get("X-Total-Count"));
        const responseData = await response.json();

        activeHttpRequest.current = activeHttpRequest.current.filter(
          (reqController) => reqController !== httpAbortController
        );

        if (!response.ok) {
          throw new Error(responseData.message);
        }

        setIsLoading(false);
        return responseData;
      } catch (e) {
        setError(e.message);
        setIsLoading(false);
        throw e;
      }
    },
    []
  );

  const clearError = () => {
    setError(null);
  };

  useEffect(() => {
    return () => {
      activeHttpRequest.current.forEach((abortController) =>
        abortController.abort()
      );
    };
  }, []);

  return { isLoading, error, execute, sendRequest, clearError, totalCount };
};
