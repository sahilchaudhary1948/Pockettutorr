export function getAnthropicApiKey(){
const key=process.env.ANTHROPIC_API_KEY;
return key?.startsWith('sk-ant-')?key:undefined;
}
