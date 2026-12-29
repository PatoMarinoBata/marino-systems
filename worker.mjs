import {connect} from 'cloudflare:sockets'
import {handle} from './mail.mjs'
export default {fetch(request,env,ctx){
 if(new URL(request.url).pathname!=='/api/contact')return env.ASSETS.fetch(request)
 return handle(request,env,connect)
}}
