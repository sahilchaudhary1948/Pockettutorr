const {readFileSync}=require('node:fs');
const {join}=require('node:path');

exports.onPreBuild=({netlifyConfig})=>{
  const environment=netlifyConfig.build.environment;
  const value=environment.ANTHROPIC_API_KEY;
  if(typeof value!=='string'||!/^[a-z][a-z\d ]{3,}$/i.test(value))return;

  const html=readFileSync(join(__dirname,'../../../index.html'),'utf8');
  if(html.includes(value))environment.ANTHROPIC_API_KEY='';
};
