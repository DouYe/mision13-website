// The dictionary of the private report: what every stored number means, in
// English and Chinese. To add a number later:
//   1. Store it in a daily table and list that table in openingHistory().
//   2. Name its column here. It then appears under "Source data", in the
//      exports and in the guide without any other change.
//   3. Add a panel in report-client.mjs only if it answers a question.
import {liveLegends} from "./legend-live.mjs";

// key: [English, Chinese]
export const columns={
  // opening_daily
  sessions:["Page loads","页面加载"],viewed:["Saw the opening","看到开场"],engaged:["Scrolled 5%","滚动 5%"],
  quarter:["Scrolled 25%","滚过 25%"],half:["Scrolled 50%","滚过 50%"],thirdQuarter:["Scrolled 75%","滚过 75%"],
  endTrack:["Scrolled to the end","走完滚动区"],assembled:["Saw the figure completed","看到拼装完成"],
  backscroll:["Scrolled back 20 points or more","回滚 ≥20 个百分点"],replay:["Replayed after completion","完成后重新播放"],
  shopJump:["Skipped to the shop","跳至商店"],productVisible:["Reached the first product","进入首件商品"],
  detail:["Opened a product after the opening","开场后打开商品详情"],added:["Added to bag after the opening","开场后加购"],
  detailAdd:["Opened a product, then added","浏览详情后加购"],completedAdd:["Completed the opening, then added","完成后加购"],
  jumpAdd:["Skipped, then added","跳过后加购"],finish2:["Finished in under 2 s","不足 2 秒完成"],
  finish5:["Finished in 2 to 5 s","2 至不足 5 秒完成"],finish10:["Finished in 5 to 10 s","5 至不足 10 秒完成"],
  finish30:["Finished in 10 to 30 s","10 至不足 30 秒完成"],finishLater:["Finished in 30 s or more","30 秒及以上完成"],
  animated:["Saw animation frames","看到动画中间帧"],fallback:["Got the still image","静态交接"],
  shelfDetail:["Saw the first product, then opened one","首件曝光后浏览详情"],shelfAdd:["Saw the first product, then added","首件曝光后加购"],
  assemblyToShelf:["Completed, then reached a product","完成后进入商品"],skippedToShelf:["Skipped, then reached a product","跳过后进入商品"],
  lateStart:["Arrived past the opening","进入时已跳过开头"],reduced:["Prefers reduced motion","选择减少动态效果"],
  // opening_funnel
  opted:["Shop page loads","购物页面加载"],cardSeen:["Saw a product card","商品卡曝光"],inspected:["Opened a product","浏览详情"],
  optionChange:["Chose a style","选择款色或规格"],packView:["Viewed a bundle","查看组合"],packAdd:["Added a bundle","组合加购"],
  savedItem:["Saved a favorite","添加收藏"],unsavedItem:["Removed a favorite","取消收藏"],addedItem:["Added to bag","加入购物袋"],
  moreUnits:["Raised a quantity","增加件数"],fewerUnits:["Lowered a quantity","减少件数"],deletedLine:["Removed an item","移除商品"],
  openedBag:["Opened the bag","打开购物袋"],checkoutStart:["Clicked checkout","点击结账"],
  afterDetailAdd:["Opened a product, then added","看详情后加购"],afterAddCheckout:["Added, then clicked checkout","加购后点击结账"],
  afterCardDetail:["Saw a card, then opened a product","曝光后进详情"],afterCardAdd:["Saw a card, then added","曝光后加购"],
  heldView:["Saw an unavailable option","看到不可售选项"],atLeast10:["Stayed 10 s or more","停留 ≥10 秒"],
  atLeast30:["Stayed 30 s or more","停留 ≥30 秒"],atLeast120:["Stayed 2 min or more","停留 ≥2 分钟"],
  english:["English","英语"],spanish:["Spanish","西班牙语"],usd:["US dollar","美元"],mxn:["Mexican peso","墨西哥比索"],
  otherMarket:["Other currency","其他币种"],phone:["Narrow screen (phone)","窄屏（手机）"],tablet:["Medium screen (tablet)","中屏（平板）"],
  desktop:["Wide screen (computer)","宽屏（电脑）"],
  // opening_handoffs
  configuredStart:["Asked for a checkout link","请求结账链接"],configuredReady:["Checkout link ready","取得有效链接"],
  configuredStop:["Checkout link blocked","结账遇到阻碍"],stockStop:["Stock or style unavailable","库存或款色限制"],
  priceStop:["Price changed","价格变化"],networkStop:["Connection or service error","连接或服务异常"],
  changedBag:["Bag changed during the check","请求中修改购物袋"],recovered:["Worked after a retry","重试后取得有效链接"],
  standardClick:["Standard checkout click","普通购物袋点击结账"],
  // opening_products
  product:["Product","商品"],reach:["Any interaction","任意触达"],impression:["Views","曝光"],available:["Seen as available","曝光时可售"],
  held:["Seen as unavailable","曝光时不可售"],opened:["Opens","打开详情"],chosen:["Style choices","选择款色"],saved:["Saves","收藏"],
  unsaved:["Unsaves","取消收藏"],addSku:["Adds to bag","加购"],increaseSku:["Quantity raised","加量"],decreaseSku:["Quantity lowered","减量"],
  removeLine:["Removals","移除"],atCheckout:["Checkout clicks","点击结账"],lookThenAdd:["Viewed, then added","曝光后加购"],
  detailThenAdd:["Opened, then added","详情后加购"],addThenCheckout:["Added, then checkout","加购后结账"],
  // opening_countries
  country:["Country","国家"],visits:["Page loads","页面加载"],openers:["Opened a product","浏览详情"],adders:["Added to bag","加入购物袋"],payers:["Clicked checkout","点击结账"],
  // opening_buttons
  axis:["Side measured","测量方向"],batches:["Groups of 4 taps","4 次触碰的组数"],unknown:["No reading","无读数"],
  small:["Under 8 px","小于 8"],medium:["8 to 16 px","8 至不足 16"],large:["16 px or more","16 及以上"],
  // searches
  query:["Search text","搜索原文"],results:["Results found","结果数"],searches:["Times searched","次数"],
  day:["Day (UTC)","日期（UTC）"],lane:["Traffic","流量来源"]
};
export const sourceNames={
  opening_daily:[["Opening animation by day","每日开场动画"],["One row per day. Each number counts page loads, at most once per page.","每天一行。每项按页面计数，同一页最多一次。"]],
  opening_funnel:[["Shopping steps by day","每日购物行为"],["What people did in the shop, by page load.","顾客在商店中的操作，按页面计数。"]],
  opening_products:[["Products by day","每日商品表现"],["One row per product per day.","每款商品每天一行。"]],
  opening_handoffs:[["Checkout links by day","每日结账链接"],["Whether the shop could prepare a Shopify checkout for bags with Legends or custom sets.","含 Legends 或自选组合的购物袋能否取得 Shopify 结账链接。"]],
  opening_countries:[["Countries by day","每日国家分布"],["Page loads and main steps per country, from Jan 1, 2027. Page loads always show. The steps need ten page loads.","各国页面加载与主要步骤，自 2027 年 1 月 1 日起。页面加载始终显示，其余步骤需满 10 次。"]],
  opening_searches:[["Searches by day","每日搜索"],["The exact text people submitted, with the results they saw.","顾客提交的搜索原文及当时的结果数。"]],
  opening_buttons:[["Button touch ranges","商品按钮触点范围"],["Groups of four taps, never linked to a visit. US, Mexico, Chile and Peru only, from January 1, 2027.","每 4 次触碰为一组，不关联任何访问。自 2027 年 1 月 1 日起，仅限美国、墨西哥、智利和秘鲁。"]]
};
export const laneNames={
  live:["All countries","正式站 · 全部国家"],pages:["US, Mexico, Chile, Peru (full detail)","正式站 · 匿名页面（美国、墨西哥、智利、秘鲁）"],basic:["Other countries (basic)","正式站 · 基础页面（其他国家）"],
  pageQA:["Live shop tests","正式站测试 · 匿名页面"],basicQA:["Live shop tests · other countries","正式站测试 · 基础页面"],
  pageLab:["Preview tests","预览测试 · 匿名页面"],basicLab:["Preview tests · other countries","预览测试 · 基础页面"],
  shop:["Older opt-in visits","旧版正式站 · 自愿参与"],qa:["Older opt-in tests","旧版正式站测试"],lab:["Older preview tests","旧版预览测试"]
};
export const reasonNames={price:["Price","价格"],shipping:["Shipping","运费或配送"],payment:["Payment","付款"],
  undecided:["Still deciding","还没决定"],soldOut:["Wanted item sold out","想买的款缺货"],other:["Something else","其他"]};

// Readable name and family for each public product code.
const lines={"squad-base":"Squad Base","clone-8":"Clone 8",base:"Squad Base",clone:"Clone 8",filo:"Filo Oscuro","filo-oscuro":"Filo Oscuro",
  aracno:"Aracno Spider-Mech","spider-mech":"Aracno Spider-Mech",unidad:"Unidad 9","dummy-9":"Unidad 9",stand:"Action stand",
  "action-stand-13":"Action stand","mech-stand":"Mech stand",multicolor:"Multicolor set","figure-kit":"Figure kit"};
const groups={legends:["Legends","Legends"],figures:["Figures","人偶"],bundles:["Bundles","组合"],extras:["Accessories","配件"]};
export const productGroups=groups;
const finishes={redblk:"red and black",whtred:"white and red",whtblu:"white and blue"};
const title=text=>text.replaceAll("-"," ").replace(/^./,c=>c.toUpperCase());
export function describeProducts(codes){
  const legend=new Map(liveLegends().map(r=>[r.key,r]));
  const refs={"ref-01":"infinity","ref-02":"infinity","ref-03":"solar","ref-04":"apex","ref-05":"pocket"};
  return codes.map(code=>{
    const [slug,option=""]=code.slice(4).split("~"),own=slug.startsWith("legend-")?slug.slice(7):option==="dark"&&slug==="ref-02"?"summoner":refs[slug];
    if(own){
      const row=legend.get(own);
      return {code,group:"legends",series:row?.series[0]||"",name:(row?.names[0]||title(own))+(slug==="ref-01"?" · style 5":slug==="ref-02"&&option!=="dark"?" · "+option:"")};
    }
    const [,kind,rest]=slug.match(/^(kit|set|offer)-(.+)$/)||[,"",slug];
    const base=refs[rest]?legend.get(refs[rest])?.names[0]||title(rest):lines[rest]||title(rest);
    const sized=kind==="offer"||kind==="kit"&&/^\d$/.test(option);
    const group=kind==="set"||sized||["multicolor","figure-kit"].includes(slug)?"bundles":/stand|bike|cloak|hoodie|robot-dog/.test(rest)?"extras":"figures";
    return {code,group,series:"",name:base+(kind==="set"?" set":"")+(sized?" × "+option+(kind==="offer"?" pack":" (new)"):option?" · "+(finishes[option]||option.replace(/^pick(\d)$/,"pick $1")):"")+(kind==="kit"&&!sized?" (new)":"")};
  });
}
