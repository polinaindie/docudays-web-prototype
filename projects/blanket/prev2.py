import json,base64,sys,subprocess
ids=sys.argv[2:]; wd=sys.argv[1]
code="const o={};for(const id of %s){const n=await figma.getNodeByIdAsync(id);const b=await n.exportAsync({format:'PNG',constraint:{type:'WIDTH',value:%s}});o[id]=figma.base64Encode(b);}return o;" % (json.dumps(ids),wd)
out=subprocess.run(["/Users/ppetri/figmosha2/.venv/bin/python","/Users/ppetri/figmosha2/figmosha.py","exec",code],capture_output=True,text=True,timeout=110).stdout
d,_=json.JSONDecoder().raw_decode(out[out.index('{'):])
for k,v in d.items():
    p="/private/tmp/claude-502/-Users-ppetri-figmosha2/9696204d-3223-4fc3-b848-1c71de2de4cb/scratchpad/sg_"+k.replace(':','_')+".png"
    open(p,'wb').write(base64.b64decode(v)); print(p)
