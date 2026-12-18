import React, { useCallback, useEffect, useState } from "react";
import { postsApi } from "../api/postsApi";
import { usersApi } from "../api/usersApi";
import PostList from "../components/posts/PostList";
import LoadingSpinner from "../components/UI/loadingSpinner/LoadingSpinner";
import { usePagination } from "../hooks/pagination-hook";

import Button from "../components/UI/Button/Button";
import { useParams } from "react-router-dom";
import Pagination from "../components/UI/pagination/Pagination";
import Avatar from "../components/UI/avatar/Avatar";

import cl from "../styles/UserPostsPage.module.css";
import PostItemSkeleton from "../components/posts/PostItemSkeleton";

import { TbArticle } from "react-icons/tb";
import { VscHeartFilled } from "react-icons/vsc";

const UserPostsPage = () => {
  const params = useParams();
  const [loadedPosts, setLoadedPosts] = useState();
  const [loadedCreator, setLoadedCreator] = useState();
  const [isLoading, setIsLoading] = useState(false);
  const { limit, page, setPage, pagesArray, updateTotalCount, changePage } =
    usePagination({ initialLimit: 4 });
  const [totalPostsCount, setTotalPostsCount] = useState();
  const [postsLikesCount, setPostsLikesCount] = useState();

  const fetchPosts = async (limit = 0, page = 0) => {
    try {
      setIsLoading(true);

      const { data: responseData, totalCount } = await postsApi.getUserPosts(
        params.userId,
        { limit, page }
      );

      setTotalPostsCount(totalCount);
      updateTotalCount(totalCount);
      setPostsLikesCount(responseData.likesCount);
      setLoadedPosts(responseData.posts);
      setIsLoading(false);
    } catch (err) {
      console.log(err);
      setIsLoading(false);
    }
  };

  const fetchCreator = async () => {
    try {
      const responseData = await usersApi.getUserById(params.userId);
      setLoadedCreator(responseData);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    // fetchPosts(limit, page);
    localStorage.setItem("sessionData", JSON.stringify({ postPage: 0 }));
    setPage(0);
    fetchPosts(limit, 0);
    fetchCreator();
    // console.log("First uses post render");
  }, []);

  const changePageHandler = (nextPage) => {
    changePage(nextPage, fetchPosts);
  };

  return (
    <>
      {loadedCreator && (
        <>
          <div className={cl.creator__container}>
            <div className={cl.creator__header}>
              <div>
                <Avatar
                  image={
                    loadedCreator.image
                      ? process.env.REACT_APP_URL + loadedCreator.image
                      : "https://cdn-icons-png.flaticon.com/512/5397/5397197.png"
                  }
                  alt="img"
                  width="12rem"
                  height="12rem"
                  // username={loadedCreator && loadedCreator.username}
                />
              </div>
              <h1>{loadedCreator.username}</h1>
            </div>
            <div className={cl.creator__posts__info}>
              <TbArticle />
              <span>{totalPostsCount}</span>
              <VscHeartFilled />
              <span>{postsLikesCount}</span>
            </div>
          </div>
        </>
      )}

      {isLoading && (
        <>
          <LoadingSpinner />
          <PostItemSkeleton itemsNumber={3} />
        </>
      )}

      {!isLoading && loadedPosts && <PostList items={loadedPosts} />}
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

export default UserPostsPage;
