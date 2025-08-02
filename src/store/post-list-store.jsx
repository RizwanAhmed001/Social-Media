import { createContext, useEffect, useCallback, useReducer, useState } from "react";

export const PostList = createContext({
  postList: [],
  addPost: () => {},
  fetching: false,
  addInitialPost: () => {},
  deletePost: () => {},
});

const postListReducer = (currentPostList, action) => {
  let newPostList = currentPostList;
  if (action.type === "DELETE_POST") {
    newPostList = currentPostList.filter((post) => {
      return post.id != action.payload.postId;
    });
  }

  else if(action.type === "ADD_INITIAL_POSTS"){
    newPostList = action.payload.posts
  }

  else if(action.type === "ADD_POST"){
    newPostList = [action.payload, ...currentPostList]
  }

  return newPostList;
};

const PostListProvider = ({ children }) => {
  const [postList, dispatchPostList] = useReducer(postListReducer, []);
  const [fetching ,setFetching] = useState(false)

  const addPost = (post) => {
    dispatchPostList({
      type: "ADD_POST",
      payload: post,
    });
  };
  const addInitialPost = useCallback((posts) => {
    dispatchPostList({
      type: "ADD_INITIAL_POSTS",
      payload: {
        posts,
      },
    });
  }, [dispatchPostList]);

  const deletePost = useCallback((postId) => {
    console.log("Delete")
    dispatchPostList({
      type: "DELETE_POST",
      payload: {
        postId: postId,
      },
    });
  }, [dispatchPostList]);

  useEffect(() => {
    const controler = new AbortController()
    const signal = controler.signal;
    setFetching(true)
    fetch("https://dummyjson.com/posts", {signal})
    .then((res) => res.json())
    .then((data) => {
      addInitialPost(data.posts);
      setFetching(false)
    })
    return () => {
      console.log("Cleaning")
      controler.abort();
    }
  }, [])

  return (
    <PostList.Provider value={{ postList, fetching, addPost, addInitialPost, deletePost }}>{children}</PostList.Provider>
  );
};



export default PostListProvider;
