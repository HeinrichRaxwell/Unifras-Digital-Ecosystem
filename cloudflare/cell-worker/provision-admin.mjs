/* One-time owner provisioning. Input is JSON on stdin, never command arguments
 * or a source-controlled seed. No plaintext password, hash or token is printed.
 * Requires an existing Wrangler login and an EMPTY cell_admins table. */
import {readFileSync} from 'node:fs';
import {homedir} from 'node:os';
import {join,resolve} from 'node:path';
import {createInterface} from 'node:readline/promises';
import {pbkdf2Sync,randomBytes,randomUUID} from 'node:crypto';

const configPath=resolve(process.argv[2]||'cloudflare/cell-worker/wrangler.toml');
const config=readFileSync(configPath,'utf8');
const account=config.match(/^account_id\s*=\s*"([a-f0-9]+)"/m)?.[1];
const database=config.match(/^database_id\s*=\s*"([a-f0-9-]+)"/m)?.[1];
const credentials=readFileSync(join(homedir(),'.wrangler','config','default.toml'),'utf8');
const token=credentials.match(/^oauth_token\s*=\s*"([^"]+)"/m)?.[1];
if(!account||!database||!token)throw Error('Wrangler account configuration is unavailable.');
const reader=createInterface({input:process.stdin,crlfDelay:Infinity});
process.stdout.write('Waiting for one provisioning JSON line on stdin. Input will not be echoed.\n');
try{
  for await(const line of reader){
    const input=JSON.parse(line),username=String(input.username||'').trim().toLowerCase(),name=String(input.name||'').trim();
    if(!/^[a-z0-9][a-z0-9_.-]{3,47}$/.test(username)||!name||name.length>80||typeof input.password!=='string'||input.password.length<12||input.password.length>128)throw Error('Invalid provisioning input.');
    const salt=randomBytes(16),hash=pbkdf2Sync(input.password,salt,100000,32,'sha256');
    const passwordHash=`pbkdf2:100000:${salt.toString('hex')}:${hash.toString('hex')}`;
    input.password='';
    const response=await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/d1/database/${database}/query`,{
      method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
      body:JSON.stringify({sql:"INSERT INTO cell_admins(id,username,name,password_hash,role) SELECT ?,?,?,?,'owner' WHERE NOT EXISTS(SELECT 1 FROM cell_admins) RETURNING id",params:[randomUUID(),username,name,passwordHash]}),
    });
    const data=await response.json();
    if(!response.ok||!data.success)throw Error('Owner provisioning failed. Check migration and Wrangler authentication.');
    if(!data.result?.[0]?.results?.length)throw Error('Owner already exists; no existing credentials were changed.');
    process.stdout.write('Owner provisioned. No credentials were printed or saved to source files.\n');break;
  }
}catch(error){process.stderr.write(error.message+'\n');process.exitCode=1;}finally{reader.close();}
