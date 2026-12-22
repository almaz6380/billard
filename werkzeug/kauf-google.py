# Legt den Kauf „Werbung entfernen“ (3,99 €) bei Google Play an und schaltet ihn frei.
# Geht erst, wenn dort eine App-Version mit BILLING-Berechtigung hochgeladen ist. Zugang: PLAY_SERVICE_ACCOUNT_JSON (Umgebung).
import os,json,time,jwt,requests,base64
s=os.environ['PLAY_SERVICE_ACCOUNT_JSON']
try: s=json.loads(s)
except Exception: s=json.loads(base64.b64decode(s))
n=int(time.time())
a=jwt.encode({'iss':s['client_email'],'scope':'https://www.googleapis.com/auth/androidpublisher','aud':s['token_uri'],'iat':n,'exp':n+3000},s['private_key'],algorithm='RS256')
t=requests.post(s['token_uri'],data={'grant_type':'urn:ietf:params:oauth:grant-type:jwt-bearer','assertion':a},timeout=30).json()['access_token']
B='https://androidpublisher.googleapis.com/androidpublisher/v3/applications/at.gallab.billard'
def r(m,p,d=None,q=None):
    x=requests.request(m,B+p,headers={'Authorization':'Bearer '+t},json=d,params=q,timeout=60)
    if not x.ok: print(m,p,x.status_code,x.text[:300]); return None
    return x.json() if x.text.strip() else {'leer':x.status_code}
T={'en-US':('Remove Ads','No more ads. Optional hint videos stay.'),
'de-DE':('Werbung entfernen','Keine Werbung mehr. Tipp-Videos freiwillig.'),
'fr-FR':('Supprimer les pubs','Plus de pubs. Vidéos d’indice facultatives.'),
'es-ES':('Quitar anuncios','Sin anuncios. Vídeos de pistas opcionales.'),
'es-MX':('Quitar anuncios','Sin anuncios. Videos de pistas opcionales.'),
'it':('Rimuovi pubblicità','Niente pubblicità. Video aiuto facoltativi.'),
'pt-BR':('Remover anúncios','Sem anúncios. Vídeos de dicas opcionais.'),
'nl-NL':('Advertenties weg','Geen advertenties. Hintvideo’s optioneel.'),
'pl':('Usuń reklamy','Bez reklam. Filmy z podpowiedzią opcjonalne.'),
'tr':('Reklamları kaldır','Reklam yok. İpucu videoları isteğe bağlı.'),
'ru':('Убрать рекламу','Без рекламы. Видео с подсказкой по желанию.'),
'ar-SA':('إزالة الإعلانات','بلا إعلانات. فيديوهات التلميح اختيارية.'),
'hi':('विज्ञापन हटाएँ','कोई विज्ञापन नहीं। संकेत वीडियो वैकल्पिक।'),
'id':('Hapus iklan','Tanpa iklan. Video petunjuk opsional.'),
'ja':('広告を削除','広告が表示されません。ヒント動画は任意です。'),
'ko':('광고 제거','광고가 사라집니다. 힌트 동영상은 선택입니다.'),
'zh-Hans':('移除广告','不再显示广告。提示视频可自愿观看。'),
'zh-Hant':('移除廣告','不再顯示廣告。提示影片可自願觀看。')}
C={'es-MX':'es-419','it':'it-IT','pl':'pl-PL','tr':'tr-TR','ru':'ru-RU','ar-SA':'ar','hi':'hi-IN','ja':'ja-JP','ko':'ko-KR','zh-Hans':'zh-CN','zh-Hant':'zh-TW'}
P='at.gallab.billard.removeads'
c=r('POST','/pricing:convertRegionPrices',{'price':{'currencyCode':'EUR','units':'3','nanos':325000000}})  # Google rechnet die Steuer dazu: 3,325 € netto = 3,99 € brutto
for k,x in c['convertedRegionPrices'].items():   # Euro-Länder und USA genau 3,99
    if x['price']['currencyCode']=='EUR' or k=='US': x['price']={'currencyCode':x['price']['currencyCode'],'units':'3','nanos':990000000}
for x in c['convertedOtherRegionsPrice'].values(): x.update(units='3',nanos=990000000)
v=c['regionVersion']['version']
d={'packageName':'at.gallab.billard','productId':P,
 'listings':[{'languageCode':C.get(k,k),'title':n,'description':b} for k,(n,b) in T.items()],
 'purchaseOptions':[{'purchaseOptionId':'standard','buyOption':{'legacyCompatible':True},
  'regionalPricingAndAvailabilityConfigs':[{'regionCode':k,'price':x['price'],'availability':'AVAILABLE'} for k,x in c['convertedRegionPrices'].items()],
  'newRegionsConfig':{**c['convertedOtherRegionsPrice'],'availability':'AVAILABLE'}}]}
o=r('PATCH','/onetimeproducts/'+P,d,{'allowMissing':'true','updateMask':'listings,purchaseOptions','regionsVersion.version':v})
if o:
    r('POST',f'/oneTimeProducts/{P}/purchaseOptions:batchUpdateStates',{'requests':[{'activatePurchaseOptionRequest':{'packageName':'at.gallab.billard','productId':P,'purchaseOptionId':'standard'}}]})
    g=r('GET','/oneTimeProducts/'+P); po=g['purchaseOptions'][0]
    print(g['productId'],len(g['listings']),'Sprachen',po['state'],len(po['regionalPricingAndAvailabilityConfigs']),'Länder')
    print({x['regionCode']:x['price'] for x in po['regionalPricingAndAvailabilityConfigs'] if x['regionCode'] in('AT','DE','CH','US','GB','JP')})
    print('Euro-Preise:',{(x['price']['units'],x['price'].get('nanos')) for x in po['regionalPricingAndAvailabilityConfigs'] if x['price']['currencyCode']=='EUR'},po['newRegionsConfig'])
