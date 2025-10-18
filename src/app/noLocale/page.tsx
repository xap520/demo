const NoLocale = () => {
  // const posts = await getData();

  // console.log(posts, 'postpostpostpostpost');
  return (
    <div>
      <div>不需要国际化的页面</div>
      {/* {posts.str} */}
      <div>{new Date().getTime()}</div>
    </div>
  );
};

export default NoLocale;
