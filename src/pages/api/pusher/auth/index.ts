import { NextApiRequest, NextApiResponse } from 'next';
import { pusherServer, pusherClient } from '~/lib/pusher'

// ! Update ts definitions
export default async function handler( req: NextApiRequest, res: NextApiResponse ) {
  // see https://pusher.com/docs/channels/server_api/authenticating-users
  const { socket_id, channel_name, user_type  } = req.body;

  // use JWTs here to authenticate users before continuing

  console.log('SERVER SIDE USER TYPE FROM PARAMS', user_type)

  const randomString = Math.random().toString(36).slice(2);

  const presenceData = {
    user_id: randomString,
    user_info: {
      user_type: user_type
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
