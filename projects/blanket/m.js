const f=mkFrame("Blanket M — Frame 1 pattern",-2150,9100,PAL.white);
await pattern(f,{colors:[PAL.green]});
rect(f,0,1380,W,320,PAL.white).name="Logo band";
await logo2(f,{color:PAL.black,bg:PAL.white,x:100,y:1478,w:1100});
return f.id;
