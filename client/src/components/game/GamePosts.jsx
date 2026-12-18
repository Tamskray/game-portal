import React, { useState, useEffect } from "react";
import { postsApi } from "../../api/postsApi";
import PostList from "../posts/PostList";

import cl from "./GamePosts.module.css";

const GamePosts = ({ postTitle }) => {
  const [searchedPosts, setSearchedPosts] = useState();

  const searchPosts = async () => {
    try {
      const responseData = await postsApi.searchPosts(postTitle);
      setSearchedPosts(responseData);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    searchPosts();
  }, []);

  console.log(searchedPosts);

  return (
    <>
      {searchedPosts && Array.isArray(searchedPosts) && (
        <div className={cl.searched__game__posts}>
          <h2>Пости пов'язані з {postTitle}</h2>
          <PostList items={searchedPosts} />
        </div>
      )}
      {searchPosts && !Array.isArray(searchedPosts) && (
        <div className={cl.searched__game__posts}>
          Не знайдено постів пов'язаних з {postTitle}
        </div>
      )}
    </>
  );
};

export default GamePosts;
