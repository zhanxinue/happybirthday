const atmosphere=document.querySelector('.pollen');
for(let i=0;i<(matchMedia('(max-width:680px)').matches?11:19);i++){
  const grain=document.createElement('i');
  grain.style.left=Math.random()*100+'%';
  grain.style.top=Math.random()*100+'%';
  grain.style.animationDelay=-Math.random()*18+'s';
  if(i<3) grain.className='drifting-petal';
  atmosphere.append(grain);
}
