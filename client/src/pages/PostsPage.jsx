import React, { useEffect, useState } from "react";
import { postsApi } from "../api/postsApi";
import { usePagination } from "../hooks/pagination-hook";

import PostList from "../components/posts/PostList";
import LoadingSpinner from "../components/UI/loadingSpinner/LoadingSpinner";
import Button from "../components/UI/button/Button";

import cl from "../styles/PostsPage.module.css";

import { useNavigate } from "react-router-dom";
import Pagination from "../components/UI/pagination/Pagination";
import PostItemSkeleton from "../components/posts/PostItemSkeleton";

const PostsPage = ({ rubric }) => {
  // localStorage.clear();
  const navigate = useNavigate();
  const [loadedPosts, setLoadedPosts] = useState();
  const [isLoading, setIsLoading] = useState(false);
  const { limit, page, pagesArray, updateTotalCount, changePage } =
    usePagination({ initialLimit: 3 });

  const fetchPosts = async (limit = 0, page = 0) => {
    try {
      setIsLoading(true);
      const { data: responseData, totalCount } = await postsApi.getPosts({
        rubric,
        limit,
        page,
      });

      updateTotalCount(totalCount);
      setLoadedPosts(responseData.posts);
      setIsLoading(false);
    } catch (err) {
      console.log(err);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // fetchPosts(limit, page);
    console.clear();
    fetchPosts(limit, page);
  }, [rubric]);

  const changePageHandler = (nextPage) => {
    changePage(nextPage, fetchPosts);
  };

  return (
    <>
      {isLoading && (
        <>
          <LoadingSpinner />
          <PostItemSkeleton itemsNumber={3} />
        </>
      )}

      {/* <PostItemSkeleton itemsNumber={1} /> */}

      {!isLoading && loadedPosts && (
        <>
          <h1 className="posts__page__title">
            &#9632; {loadedPosts && loadedPosts[0]?.rubric}
          </h1>
          <PostList items={loadedPosts} />{" "}
        </>
      )}
      {pagesArray && pagesArray.length > 1 && (
        <Pagination
          pagesArray={pagesArray}
          currentPage={page}
          changePage={changePageHandler}
        />
      )}
    </>
  );
};

export default PostsPage;
