import { Hono } from 'hono';
import type { OnAppInstallRequest, TriggerResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { createAppPost } from '../core/posts';

export const triggers = new Hono();

// installed in a subreddit: the app's post right away
triggers.post('/on-app-install', async (c) => {
  try {
    const input = await c.req.json<OnAppInstallRequest>();
    const post = await createAppPost();
    return c.json<TriggerResponse>({ status: 'success', message: `Spider Diorama post ${post.id} in r/${context.subredditName} (trigger: ${input.type})` }, 200);
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    return c.json<TriggerResponse>({ status: 'error', message: 'Failed to create the post' }, 400);
  }
});
