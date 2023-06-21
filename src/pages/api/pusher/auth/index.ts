import { NextApiRequest, NextApiResponse } from 'next';
import { pusherServer, pusherClient } from '~/lib/pusher'

export default async function handler( req: NextApiRequest, res: NextApiResponse ) {
  // see https://pusher.com/docs/channels/server_api/authenticating-users
  const { socket_id, channel_name, user } = req.body;

  // use JWTs here to authenticate users before continuing

  const randomString = Math.random().toString(36).slice(2);

  const presenceData = {
    user_id: randomString,
    user_info: {
      user_type: user
    },
  };

  try {
    const auth = pusherServer.authorizeChannel(socket_id, channel_name, presenceData);
    console.log('AUTH IN SERVER', auth)
    res.send(auth);    
  } catch (error) {
      console.error(error)
  }
  
}
