"""Check the moving wavefront, exact recovery and reduced-motion behaviour."""
from layout import folder, load_fixture, sync_playwright, shutil

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    for w,h,touch in [(1440,900,False),(689,889,False),(390,844,True)]:
        page = browser.new_page(viewport={'width':w,'height':h},has_touch=touch,
                                device_scale_factor=2 if touch else 1)
        errors = []
        page.on('pageerror',lambda error: errors.append(str(error)))
        load_fixture(page)
        page.evaluate('document.fonts.ready')
        page.wait_for_timeout(100)
        x,y=round(w*.25),round(h*.43)
        canvas=page.locator('.seventeen')
        canvas.evaluate("""(el,[x,y])=>{
          const ctx=el.getContext('2d'),r=el.width/el.clientWidth;
          const alpha=()=>ctx.getImageData(0,0,el.width,el.height).data;
          const still=alpha();
          el.measure=()=>{
            const sample=alpha();
            let changed=0,distance=0;
            for(let i=3;i<sample.length;i+=4){
              if(Math.abs(still[i]-sample[i])<3)continue;
              const idx=(i-3)/4;
              changed++;
              distance+=Math.hypot(idx%el.width/r-x,Math.floor(idx/el.width)/r-y);
            }
            return [changed,distance/(changed||1)];
          };
        }""",[x,y])
        def measure():return canvas.evaluate('el=>el.measure()')
        if touch:page.touchscreen.tap(x,y)
        else:page.mouse.move(x,y)
        page.wait_for_timeout(100)
        early=measure()
        page.screenshot(path=folder/f'ripple-{w}.png')
        page.wait_for_timeout(200)
        late=measure()
        print(w,early,late)
        assert early[0]>100 and late[1]>early[1]+20
        page.wait_for_timeout(1150)
        assert measure()==[0,0]
        if not touch:
            for i in range(10):
                page.mouse.move(x+i*w*.05,y+i*9)
                page.wait_for_timeout(46)
            page.screenshot(path=folder/f'trail-{w}.png')
        page.emulate_media(reduced_motion='reduce')
        page.wait_for_timeout(120)
        if touch:page.touchscreen.tap(x,y)
        else:page.mouse.move(x,y)
        page.wait_for_timeout(130)
        assert measure()==[0,0]
        assert not errors,errors
        page.close()
    browser.close()
