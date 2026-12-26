"""Copy catalog assets without resizing or recompressing. Run from this workspace."""
from pathlib import Path
import json,shutil,hashlib
ROOT=Path(__file__).resolve().parent
SOURCE=ROOT.parent/'图册图片_原画质分类'
assets={r['id']:r for r in json.loads((SOURCE/'图片索引.json').read_text(encoding='utf8'))['assets']}
items=[
('serene-lounge',588,'sofas','Serene lounge set','Serene 山野休闲组合','A soft place to slow down. Generous seating and an open silhouette bring an easy rhythm to the terrace.','舒展的坐感与轻盈轮廓，让露台拥有自在的生活节奏。',[589,590]),
('arc-modular',582,'sofas','Arc modular collection','Arc 弧线模块沙发','A gentle curve, a new perspective. Build an inviting conversation space around the way you live.','柔和的弧线围合自然的交流空间，组合出适合自己的户外角落。',[583,584]),
('linea-lounge',632,'sofas','Linea lounge set','Linea 线条休闲组合','Quiet lines and considered proportions. A versatile starting point for contemporary outdoor spaces.','干净线条与舒适比例，为现代户外空间留出更多想象。',[634,635]),
('haven-corner',657,'sofas','Haven corner sofa','Haven 转角沙发','Room for everyone, and a little more. A relaxed corner arrangement for long conversations outside.','从容的转角布局，为漫长的户外相聚留足空间。',[658,662]),
('terra-sofa',747,'sofas','Terra modular sofa','Terra 低座模块沙发','Low, relaxed and made for gathering. A composition that feels at home beneath an open sky.','舒展低座与自由组合，让日常在天空之下慢下来。',[748,749]),
('luma-lounge',777,'sofas','Luma lounge collection','Luma 轻境休闲系列','Comfort with a lighter touch. Create an outdoor room that feels calm, open and entirely yours.','在轻盈轮廓中容纳舒适，创造安静而开放的户外客厅。',[778,779]),
('cove-lounge',809,'sofas','Cove lounge collection','Cove 围合休闲系列','Defined lines meet generous cushions. A welcoming setting for coffee, conversation and quiet afternoons.','利落的轮廓遇见丰盈靠垫，让咖啡、闲谈与午后都有归处。',[810,811]),
('oliva-modular',871,'sofas','Oliva curved sofa','Oliva 环形模块沙发','Bring people together with a flowing, sociable layout. An expressive centrepiece for open-air living.','流动的曲线，围合出亲密相聚的户外中心。',[870,873]),
('dune-lounge',920,'sofas','Dune lounge set','Dune 沙丘休闲组合','Natural-looking tones, tactile details and a laid-back silhouette for everyday moments outdoors.','温和色调与富有触感的细节，融入每一次自在的户外日常。',[909,910]),
('gather-dining',659,'dining','Gather dining collection','Gather 相聚餐桌椅','An invitation to stay a little longer. A generous dining setting for shared meals and unhurried evenings.','一张让人愿意多坐一会儿的餐桌，盛放分享与从容的夜晚。',[681,696]),
('frame-dining',753,'dining','Frame dining set','Frame 框景餐桌椅','Clean geometry and an easy presence. Bring a contemporary dining space to your garden or terrace.','清晰几何与自在气质，让花园和露台成为新的用餐空间。',[754,764]),
('coast-dining',793,'dining','Coast dining collection','Coast 海岸餐桌椅','Light in feeling, generous in possibility. A dining collection for sunlit breakfasts and evenings with friends.','轻盈气质与宽裕布局，陪伴阳光早餐与好友相聚。',[1024,1027]),
('woven-dining',931,'dining','Woven dining set','Woven 编织餐桌椅','A tactile weave and a balanced shape. An inviting focal point for a relaxed outdoor dining area.','富有触感的编织与平衡造型，为户外用餐增添温度。',[935,993]),
('horizon-dining',1045,'dining','Horizon dining table set','Horizon 长桌组合','Make room for every guest. A generous long-table arrangement for homes and hospitality spaces.','为每一位来客留座，适合家用与商业空间的长桌组合。',[1076,1078]),
('form-dining',1195,'dining','Form dining collection','Form 形构餐桌椅','A clear silhouette with a warm, everyday feel. A considered setting for outdoor meals.','清晰轮廓与温暖日常感，为每一餐带来恰好的仪式。',[1199,1202]),
('drift-lounger',592,'loungers','Drift sun lounger','Drift 日光躺椅','Find your favourite angle on the afternoon. A laid-back poolside companion for quieter moments.','找到午后最自在的角度，安放池畔片刻的宁静。',[609,627]),
('slim-lounger',684,'loungers','Slim sun lounger','Slim 简线躺椅','An uncluttered silhouette that lets the setting shine. For terraces, gardens and poolside retreats.','简洁的线条，把目光还给风景，融入露台、花园与泳池。',[699,1082]),
('rest-daybed',704,'loungers','Rest outdoor daybed','Rest 户外休闲床','A space to pause between plans. Settle in with a book and let the day unfold at its own pace.','把计划暂放一边，带一本书，任由时光自然流淌。',[710,711]),
('shore-lounger',755,'loungers','Shore sun lounger','Shore 休憩躺椅','Relaxed proportions and a welcoming surface. A simple invitation to spend more time outside.','舒展比例与温和气质，邀请你多留一些时间在户外。',[756,772]),
('sol-lounger',1000,'loungers','Sol sun lounger','Sol 日光躺椅','A clean-lined companion to long, bright days. An easy addition to the outdoor retreat.','与漫长晴日相伴的清爽线条，轻松融入户外休憩空间。',[1005,1084]),
('nest-canopy',1165,'loungers','Nest canopy daybed','Nest 带篷休闲床','A little shelter, a softer pace. Create a more intimate corner in an open-air space.','一点遮蔽，一份松弛，在开放空间中创造亲密角落。',[1169,1166]),
('sway-swing',649,'swings','Sway garden swing','Sway 花园秋千','A gentle change of pace. A sheltered seat for a moment alone or time shared together.','轻轻摇动，放慢节奏；独处或相伴，都有舒服的位置。',[652,656]),
('leaf-hanging',1344,'swings','Leaf hanging chair','Leaf 叶形吊篮','An expressive woven form and a sheltered seat. Make a quiet corner feel like a destination.','富有表现力的编织轮廓，将安静角落变成值得停留的地方。',[1345,1343]),
('breeze-swing',1338,'swings','Breeze garden swing','Breeze 双人秋千','An open-air seat with room to share. Bring a slower rhythm to the garden.','为分享而留出的户外座位，让花园拥有更缓慢的节奏。',[1342,1374]),
('cloud-hanging',1401,'swings','Cloud hanging chair','Cloud 云朵吊篮','A cocoon-like shape for everyday escapes. Settle into your own small outdoor sanctuary.','如茧般包裹的轮廓，安放属于自己的小小户外天地。',[1381,1380]),
('parasol-one',1427,'parasols','Cantilever parasol collection','侧立遮阳伞系列','Shade that opens up the day. Explore a range of outdoor parasols for flexible, comfortable settings.','让阴凉延展日常，探索适合不同户外空间的遮阳选择。',[1430,1431]),
('parasol-two',1440,'parasols','Terrace parasol collection','露台遮阳伞系列','Create a comfortable place to gather beneath the sun. Configuration can be discussed with our team.','在阳光之下留一处舒适相聚的空间，配置可与我们沟通。',[1447,1467]),
('cabana-retreat',818,'cabana','Cabana outdoor daybed','Cabana 带篷休闲床','An outdoor room of your own. A framed retreat that brings structure and comfort to the landscape.','把舒适安放在风景之中，构筑属于自己的户外房间。',[816,824]),
('garden-pavilion',1490,'cabana','Garden pavilion collection','花园凉亭系列','Define a place for outdoor living. Explore sheltered settings for gardens and hospitality projects.','为户外生活划出舒适边界，适合花园与商业空间。',[1489,1491]),
('accent-tables',1203,'tables','Accent side tables','Accent 茶几边桌','The finishing touch within easy reach. Bring practical surfaces and a thoughtful detail to your setting.','一处顺手的置物空间，也是一笔恰到好处的细节。',[1208,1206]),
('serve-trolley',1215,'tables','Serve outdoor trolley','Serve 户外餐车','Keep the essentials close. A mobile companion for shared meals and afternoons outdoors.','让所需触手可及，陪伴户外用餐与惬意午后。',[1213,1214]),
('evening-light',1492,'lighting','Evening outdoor lighting','Evening 户外灯具','Give the evening a softer atmosphere. Add a considered glow to your open-air setting.','用温柔光线延续夜晚的户外生活。',[1242,1241]),
]
mapping={};provenance=[]
def copy_asset(i):
 if i in mapping:return mapping[i]
 r=assets[i];path=SOURCE/(r.get('preferred_path') or r.get('display_path') or r.get('alpha_path') or r['path']);ext=path.suffix.lower();name=f'catalog-{i:04d}{ext}';target=ROOT/'assets/images'/name
 shutil.copyfile(path,target);assert hashlib.sha256(path.read_bytes()).digest()==hashlib.sha256(target.read_bytes()).digest()
 mapping[i]='assets/images/'+name;provenance.append({'asset':mapping[i],'catalog_id':i,'width':r['width'],'height':r['height'],'sources':r['sources'],'sha256':hashlib.sha256(target.read_bytes()).hexdigest()});return mapping[i]
products=[]
for n,(slug,i,cat,en,zh,desc_en,desc_zh,extra) in enumerate(items):
 products.append({'id':slug,'code':f'RP-{cat[:2].upper()}-{n+1:03d}','category':cat,'name':{'en':en,'zh':zh},'description':{'en':desc_en,'zh':desc_zh},'image':copy_asset(i),'gallery':[copy_asset(x) for x in [i]+extra],'featured':n in [0,4,9,16,20,22],'catalogAssetId':i})
for i in [588,747,659,592,1344,1322,401,1273,391,392,1105,1282,1291,1299,1302,1314,1403,1467,809,1062]:copy_asset(i)
(ROOT/'assets/js/products.json').write_text(json.dumps(products,ensure_ascii=False,indent=2),encoding='utf8')
(ROOT/'assets/js/image-map.json').write_text(json.dumps(mapping,ensure_ascii=False,indent=2),encoding='utf8')
(ROOT/'IMAGE-SOURCES.json').write_text(json.dumps(provenance,ensure_ascii=False,indent=2),encoding='utf8')
print('products',len(products),'images',len(mapping),'MiB',round(sum(p.stat().st_size for p in (ROOT/'assets/images').iterdir())/1024**2,1))
