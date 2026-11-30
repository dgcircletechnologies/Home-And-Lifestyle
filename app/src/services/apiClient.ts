import * as SecureStore from 'expo-secure-store';
import { env } from '../config/env';
const TOKEN_KEY='access-token';
export const setAccessToken=(token:string|null)=>token?SecureStore.setItemAsync(TOKEN_KEY,token):SecureStore.deleteItemAsync(TOKEN_KEY);
export const getAccessToken=()=>SecureStore.getItemAsync(TOKEN_KEY);
export async function apiClient<T>(path:string,options:{method?:string;body?:unknown;auth?:boolean}={}){const token=options.auth===false?null:await getAccessToken();const response=await fetch(`${env.apiBaseUrl}/${path.replace(/^\//,'')}`,{method:options.method??'GET',headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})},...(options.body===undefined?{}:{body:JSON.stringify(options.body)})});const payload=response.status===204?null:await response.json();if(!response.ok)throw new Error(payload?.error?.message??payload?.message??`Request failed (${response.status})`);return payload as T;}
