import { useCallback, useMemo, useState } from "react";
import { getPageCount, getPagesArray } from "../utils/pages";

const getInitialPage = (persistSession) => {
  if (!persistSession) return 0;
  try {
    const storedData = JSON.parse(localStorage.getItem("sessionData"));
    return storedData?.postPage ?? 0;
  } catch {
    return 0;
  }
};

export const usePagination = ({
  initialLimit = 3,
  persistSession = true,
} = {}) => {
  const [limit] = useState(initialLimit);
  const [page, setPage] = useState(() => getInitialPage(persistSession));
  const [totalPages, setTotalPages] = useState(0);

  const pagesArray = useMemo(() => getPagesArray(totalPages), [totalPages]);

  const updateTotalCount = useCallback(
    (totalCount) => {
      setTotalPages(getPageCount(totalCount, limit));
    },
    [limit]
  );

  const changePage = useCallback(
    (nextPage, onPageChange) => {
      setPage(nextPage);
      if (persistSession) {
        localStorage.setItem(
          "sessionData",
          JSON.stringify({ postPage: nextPage })
        );
      }
      if (onPageChange) {
        onPageChange(limit, nextPage);
      }
    },
    [limit, persistSession]
  );

  return {
    limit,
    page,
    setPage,
    totalPages,
    pagesArray,
    updateTotalCount,
    changePage,
  };
};
