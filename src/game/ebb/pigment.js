// Composed on the actual glaze, before telegraph heat and the silhouette pass.
// The enemy's coat and the player's red mantle stay distinguishable in ink.
export const grounds=`
  if(drowned.x>.5 && world.x>150.) {
    float plate=drowned.x;
    float raid=drowned.y;
    float canvas=(1.-smoothstep(.06,.28,abs(world.y)))*smoothstep(.68,.93,n.y);
    float radius=length(deck);
    float angle=atan(deck.y,deck.x+.00021);
    float inkLine=grit(deck*vec2(2.07,23.13)+.341*fine);
    float paper=grit(deck*vec2(8.711,1.527)+.53*drybrush);
    vec2 measure=vec2(deck.x,-deck.y)*panelStretch;
    vec2 printed=measure/32.+vec2(.5);
    float core=1.-smoothstep(14.38,15.96,max(abs(measure.x),abs(measure.y)));
    if(plate<1.5){
      float rise=drowned.w>.983?1.:0.;
      float edgeOfWash=deck.x+16.712-36.43*clamp(drowned.z*.91,0.,1.)+paper*1.43+.7*inkLine;
      float wipe=1.-smoothstep(-1.622,1.96,edgeOfWash);
      float laid=max(raid*wipe,rise*.67);
      float flow=sin(deck.y*2.74+.861*deck.x-1.117*time+paper)+sin(.931*deck.x+.751*time);
      float moving=smoothstep(1.033,6.464,deck.y)*(1.-smoothstep(8.74,13.48,abs(deck.x)))*.00237;
      vec3 scene=texture2D(panelArt,printed+vec2(moving*flow,moving*inkLine)).rgb;
      float pool=smoothstep(.463,.827,scene.g)*smoothstep(2.161,9.11,deck.y);
      float silk=1.-smoothstep(.05,.131,abs(sin(deck.y*3.65+.477*flow+.26*paper)));
      scene+=pool*vec3(.047,.039,.031)*silk;
      scene*=.948+.048*paper+.017*inkLine;
      float black=dot(c,vec3(.33,.54,.13));
      vec3 line=mix(vec3(.021,.067,.071),vec3(.822,.832,.742),smoothstep(.111,.854,black));
      if(kind<.5){
        float wet=1.-smoothstep(.083,1.717,abs(edgeOfWash));
        vec3 flood=scene*(.511+.47*h)*(.936+.096*black);
        flood=mix(flood,vec3(.056,.112,.121),wet*(.443+.231*paper));
        vec3 shading=mix(line,flood,canvas);
        float local=max(.12*drowned.w,laid);
        c=mix(c,shading,core*local);
      }else{
        c=mix(c,line,.486*laid*(1.-smoothstep(.039,.29,paint.r-paint.g)));
        c+=vec3(.131,.082,.024)*edge*laid;
      }
    }else{
      float detail=drowned.w;
      float printedAmount=detail;
      vec2 sampleAt=printed;
      vec3 glowInk=vec3(0.);
      vec3 accent=vec3(0.);
      float body=0.;
      float oil=.441;
      if(plate<2.5){
        // Candle passes behind the figures, not in front of their strings.
        float pool=1.-smoothstep(2.418,8.211,length(deck-vec2(2.513*sin(time*.79),1.214*cos(time*.693))));
        float folds=smoothstep(.421,.963,abs(sin(deck.x*1.79+.461*grit(deck*.372)+time*.47)));
        glowInk=vec3(.211,.117,.028)*pool+vec3(.114,.018,.011)*folds*smoothstep(4.74,11.,radius);
        accent=vec3(.311,.091,.012);
        body=pool*.63+.182;
      }else if(plate<3.5){
        float seam=abs(sin(.897*radius+3.57*angle+.218*coarse+.171*time));
        float trace=pow(1.-seam,14.)*(.537+.414*paper);
        float heat=smoothstep(8.281,12.741,radius);
        glowInk=vec3(.736,.197,.041)*heat*(.217+.17*raid+.351*trace);
        accent=vec3(.362,.114,.014);
        body=.271+.341*heat;
        oil=.653;
      }else if(plate<4.5){
        float wind=grit(deck*vec2(.351,2.719)+.141*paper+vec2(time*.231,0.));
        float passing=smoothstep(.763,.913,wind+.116*coarse);
        glowInk=vec3(.196,.231,.271)*passing*(.126+.281*smoothstep(1.433,8.761,radius));
        body=.161+.483*edge;accent=vec3(.038,.174,.227);
        oil=.536;
      }else if(plate<5.5){
        float hand=1.-smoothstep(.01,.025,abs(sin(angle-time*.661)));
        float sweep=.707*hand*smoothstep(1.767,2.223,radius)*(1.-smoothstep(6.71,7.124,radius));
        float ratchet=step(.65,cos(3.471*time-.337))*pow(abs(sin(6.*angle)),17.);
        glowInk=vec3(.614,.366,.119)*(sweep+.099*ratchet*smoothstep(7.133,8.733,radius));
        body=.313;accent=vec3(.287,.167,.038);
      }else if(plate<6.5){
        vec2 stars=deck*2.14+vec2(.117,.68);
        float dots=smoothstep(.723,.953,hash(floor(stars)))*(1.-smoothstep(.061,.122,length(fract(stars)-.5)));
        float ribbon=pow(1.-abs(sin(.313*radius-1.797*angle+.33*coarse+.11*time)),5.);
        glowInk=vec3(.061,.049,.117)*ribbon+vec3(.895,.731,.653)*dots*(.538+.44*sin(time*1.76+angle*3.4));
        accent=vec3(.246,.139,.431);body=.591;
        oil=.313;
      }else if(plate<7.5){
        float bend=sin(6.*angle+radius*.15)*.421;
        float ripple=pow(1.-abs(sin(radius*.93-.42*time+bend)),8.);
        glowInk=vec3(.067,.151,.156)*ripple;
        body=.334;accent=vec3(.109,.363,.286);
        printedAmount=max(.521,detail);
      }else{
        // Let the page breathe under the actors. Motion stays near the margin;
        // hard zones retain their own shape pass above paper and cast shadows.
        float border=smoothstep(4.8,8.9,radius);
        float silk=sin(deck.x*.698+deck.y*.273+time*.87);
        float prism=0.5+0.5*sin(deck.y*.812+time*.761+angle*3.);
        printedAmount*=.714+.285*border;
        body=.297+.168*edge;
        if(plate<8.5){
          sampleAt+=vec2(.0018,.001)*border*silk;
          glowInk=vec3(.075,.046,.013)*border*pow(1.-abs(silk),3.);
          accent=vec3(.127,.049,.011);
        }else if(plate<9.5){
          float passing=pow(.5+.5*sin(time*.823+angle*5.+radius*.419),8.);
          glowInk=(vec3(.141,.221,.267)*passing+vec3(.141,.061,.016)*prism)*border;
          accent=vec3(.064,.149,.191);
        }else if(plate<10.5){
          float rip=sin(deck.y*8.+time*.94+.917*silk);
          sampleAt.x+=.0024*rip*smoothstep(3.,9.,deck.y);
          glowInk=vec3(.078,.107,.061)*border*prism;
          accent=vec3(.021,.128,.081);
        }else if(plate<11.5){
          float plan=pow(.5+.5*sin(deck.y*1.741+time*.784+inkLine*.93),9.);
          glowInk=vec3(.117,.232,.262)*plan*(.164+.836*border);
          accent=vec3(.021,.139,.191);
        }else if(plate<12.5){
          float flint=pow(max(0.,cos(angle*17.+radius*.463-time*.291)),12.);
          glowInk=vec3(.213,.103,.011)*flint*border*(.476+.367*prism);
          accent=vec3(.217,.087,.021);
        }else if(plate<13.5){
          float dawn=.5+.5*sin(time*.491+deck.y*.731);
          glowInk=vec3(.153,.081,.082)*dawn*border;
          sampleAt.y+=.0014*silk*prism*border;
          accent=vec3(.098,.061,.144);
        }else if(plate<14.5){
          // Silver salts crystallise at the edge. No full-field flash.
          float salt=pow(.5+.5*sin(deck.y*.822+time*.89+deck.x*.161+inkLine*.411),6.);
          float gate=smoothstep(.8,.987,sin(deck.x*28.14+fine*.581));
          glowInk=vec3(.143,.087,.031)*border*(salt*.781+gate*paper*.627);
          accent=vec3(.228,.109,.062);
          printedAmount=.828+.166*border;
        }else if(plate>20.5&&plate<21.5){
          glowInk=vec3(.025,.052,.058)*border*(.58+.42*paper);
          accent=vec3(.015,.059,.072);
        }else{
          // A quiet shop has dry, matte ink. Only the paper cards light up.
          glowInk=vec3(.039,.03,.018)*border*(.395+.605*paper);
          accent=vec3(.119,.067,.045);
          printedAmount=.849+.151*border;
        }
      }
      if(kind<.5){
        vec3 glaze=texture2D(panelArt,sampleAt).rgb;
        float micro=1.+(fine-.5)*.063+(drybrush-.51)*.051;
        vec3 fired=(glaze*micro*(.973+.052*paper)+glowInk)*mix(.491,1.,h);
        float goldvein=smoothstep(.282,.522,glaze.r-glaze.b);
        fired+=goldvein*.091*vec3(1.,.571,.21)*(.513+.484*sin(1.4*time+radius+coarse));
        fired+=vec3(.976,.794,.624)*warm*.126+vec3(.368,.792,1.)*cold*.062;
        c=mix(c,fired,printedAmount*canvas*core*printGain);
        c+=glowInk*canvas*(1.-detail)*.362*printGain;
      }else c+=accent*body*(.398+.76*edge)*(.724+.225*raid);
    }
  }
`;
