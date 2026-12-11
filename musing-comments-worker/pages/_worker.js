export default {
  fetch(request, env) {
    if (new URL(request.url).pathname !== "/api/musing-comments") {
      return new Response("Not found", { status: 404 });
    }

    return env.MUSING_COMMENTS.fetch(request);
  },
};
