// Original, learner-facing English examples and meanings; grouped by textbook checklist.
(()=>{
const groups=[];
function group(id,title,en,sections){groups.push({id,title,en,sections})}
group(1,'年代与时间','Time & chronology',{
'基础时间单位':`time|时间|the period available to do something|We have enough {time} to finish the project.|speed,space,money
second|秒|one sixtieth of a minute|The camera takes a photo in less than a {second}.|minute,hour,day
minute|分钟|sixty seconds|The timer rang after one {minute}.|second,hour,week
hour|小时|sixty minutes|The lecture lasts one {hour}, from 9 to 10.|minute,day,month
day|天|a period of twenty-four hours|The plant needs water once a {day}.|week,month,year
yesterday|昨天|the day before today|I missed the meeting {yesterday}, but I am here today.|tomorrow,tonight,now
today|今天|the current day|The museum is open {today} but closed tomorrow.|yesterday,tomorrow,tonight
tomorrow|明天|the day after today|We will submit our work {tomorrow}, not today.|yesterday,now,tonight
week|星期|a period of seven days|The course lasts one {week}, from Monday through Sunday.|day,month,year
fortnight|两周|a period of fourteen days|She returned after a {fortnight}, exactly two weeks later.|week,month,decade
month|月|one of the twelve divisions of a year|Rent is paid once a {month}.|hour,decade,century
year|年|a period of twelve months|The project took a whole {year}, from January to December.|week,month,decade
decade|十年|a period of ten years|The population doubled over a {decade}, from 2010 to 2020.|century,year,fortnight
century|世纪|a period of one hundred years|The bridge survived for a {century}, from 1900 to 2000.|decade,year,month
weekend|周末|Saturday and Sunday|The office is closed at the {weekend} but open on Monday.|weekday,midday,midnight
weekday|工作日|a day from Monday to Friday|Tickets are cheaper on a {weekday} such as Tuesday.|weekend,century,night
morning|早晨|the part of the day before noon|The bus leaves at eight in the {morning}.|afternoon,evening,night
afternoon|下午|the part of the day after noon and before evening|The workshop starts at two in the {afternoon}.|morning,night,midnight
evening|傍晚；晚上|the later part of the day before bedtime|We had dinner at seven in the {evening}.|morning,midday,dawn
night|夜晚|the dark part of the day|Owls hunt at {night}, when the sun is gone.|noon,afternoon,morning
midday|中午|the middle of the day around twelve|At {midday}, the sun was high above the hikers.|midnight,dusk,dawn
noon|正午|twelve o'clock in the daytime|The shop closes for lunch at {noon}.|midnight,dusk,sunrise
midnight|午夜|twelve o'clock at night|The fireworks began at {midnight} on New Year's Eve.|noon,dawn,afternoon
dawn|黎明|the first light of day|Birds began singing at {dawn}, before the sun appeared.|dusk,midnight,noon
dusk|黄昏|the period of fading light after sunset|At {dusk}, the street lights came on.|dawn,noon,midday
sunrise|日出|the moment the sun appears above the horizon|The hikers reached the summit before {sunrise} to watch the sky brighten.|sunset,midnight,noon
sunset|日落|the moment the sun disappears below the horizon|We watched the red sky at {sunset} as daylight ended.|sunrise,midday,dawn`,
'星期、季节与月份':`Monday|星期一|the day immediately after Sunday|The new school week starts on {Monday}, after Sunday.|Tuesday,Friday,Saturday
Tuesday|星期二|the day immediately after Monday|If today is Monday, the appointment is on {Tuesday}.|Wednesday,Friday,Sunday
Wednesday|星期三|the day between Tuesday and Thursday|Our midweek meeting is on {Wednesday}, the day after Tuesday.|Monday,Thursday,Saturday
Thursday|星期四|the day before Friday|The deadline is {Thursday}, one day before Friday.|Tuesday,Wednesday,Sunday
Friday|星期五|the day immediately before Saturday|The final lesson is on {Friday}, just before Saturday.|Monday,Tuesday,Thursday
Saturday|星期六|the day between Friday and Sunday|The match is on {Saturday}, the first day of the weekend.|Monday,Friday,Sunday
Sunday|星期日|the day immediately before Monday|We visit Grandma on {Sunday}, the day before Monday.|Tuesday,Thursday,Saturday
season|季节|one of four main periods of the year|Autumn is the {season} when many leaves change colour.|month,weekday,decade
spring|春季|the season after winter and before summer|Flowers bloom in {spring} as winter ends.|summer,autumn,winter
summer|夏季|the warmest season of the year|Many students travel during the {summer} holiday in July.|spring,autumn,winter
autumn|秋季|the season between summer and winter|Leaves begin falling in {autumn} after summer.|spring,summer,winter
winter|冬季|the coldest season of the year|The lake froze during {winter}.|spring,summer,autumn
January|一月|the first month of the year|Our calendar starts in {January}.|February,December,March
February|二月|the second month of the year|The shortest month, {February}, usually has 28 days.|January,March,April
March|三月|the third month of the year|The festival begins in {March}, immediately after February.|April,May,January
April|四月|the fourth month of the year|The report is due in {April}, the month after March.|June,May,February
May|五月|the fifth month of the year|The exam is in {May}, the month between April and June.|April,July,August
June|六月|the sixth month of the year|The first half of the year ends in {June}.|May,July,September
July|七月|the seventh month of the year|The second half of the year begins in {July}.|June,August,October
August|八月|the eighth month of the year|The camp runs in {August}, the month after July.|June,September,November
September|九月|the ninth month of the year|The term starts in {September}, right after August.|October,November,July
October|十月|the tenth month of the year|The event is in {October}, the month before November.|September,December,August
November|十一月|the eleventh month of the year|The deadline is in {November}, between October and December.|October,December,September
December|十二月|the last month of the year|The annual report appears in {December}, the final month.|January,November,February`,
'时间频度':`frequency|频率|how often something occurs|Researchers recorded the {frequency} of bus delays each week.|duration,capacity,location
never|从不|not at any time|I have {never} visited London, not even once.|always,often,usually
rarely|很少|not often|The desert {rarely} receives rain, perhaps once a year.|always,daily,frequently
seldom|很少|only on a few occasions|She {seldom} eats out because she cooks nearly every meal.|always,normally,weekly
barely|几乎不；仅仅|only just or almost not|He could {barely} hear the announcement over the noise.|clearly,completely,easily
occasionally|偶尔|from time to time|We {occasionally} visit the museum, perhaps a few times a year.|always,never,daily
sometimes|有时|on some occasions but not all|I {sometimes} walk to school, but on other days I take the bus.|always,never,permanently
often|经常|many times or frequently|The team {often} practises after school, several times a week.|never,rarely,once
usually|通常|on most occasions|We {usually} eat at home, although we occasionally go out.|never,rarely,immediately
normally|通常；正常情况下|under ordinary conditions|The train {normally} arrives on time, except during storms.|never,rarely,permanently
always|总是|on every occasion|She {always} checks her answer before submitting, without exception.|never,sometimes,rarely
every|每一|each one without exception|The library is cleaned {every} day, including Sundays.|some,no,few
daily|每天的；每日|happening each day|The newspaper provides {daily} updates, seven days a week.|weekly,monthly,yearly
weekly|每周的|happening once a week|The team holds a {weekly} meeting every Monday.|daily,monthly,annual
monthly|每月的|happening once a month|The magazine publishes a {monthly} edition, twelve issues a year.|daily,weekly,quarterly
quarterly|每季度的|happening four times a year|The company releases {quarterly} results every three months.|daily,weekly,annual
yearly|每年的|happening once each year|The festival is a {yearly} tradition held every August.|daily,weekly,monthly
annual|每年的|occurring once a year|The school holds its {annual} sports day once each year.|daily,monthly,quarterly`,
'其他与时间有关的表达':`o'clock|整点|used with a whole hour when telling time|The class begins at nine {o'clock} exactly.|a.m.,p.m.,ago
a.m.|上午|the hours from midnight until noon|Her flight leaves at 8 {a.m.}, before breakfast.|p.m.,ago,nowadays
p.m.|下午；晚上|the hours from noon until midnight|Dinner is served at 7 {p.m.}, after work.|a.m.,ago,early
CE|公元|Common Era, the calendar years after the traditional beginning of the era|The city was founded in 500 {CE}, five centuries after year 1.|BCE,a.m.,p.m.
BCE|公元前|Before Common Era, years before the traditional beginning of the era|The ancient temple was built in 300 {BCE}, before year 1.|CE,a.m.,p.m.
once|一次；曾经|one time|I have visited that city only {once}.|twice,always,never
tonight|今晚|during the evening or night of today|We are watching a film {tonight}, after dinner.|yesterday,tomorrow,morning
eve|前夕|the evening or day immediately before a special event|Families gathered on the {eve} of the festival.|afternoon,decade,century
ago|以前|before the present time|The school opened ten years {ago}.|later,soon,now
last|上一个的；最近过去的|most recent before the present one|We met {last} Monday, a week before today.|next,every,first
ever|曾经；任何时候|at any time|Have you {ever} seen snow in summer?|never,only,soon
now|现在|at the present moment|We need an answer {now}, not next week.|then,ago,later
then|那时；然后|at that past or future time|In 1990 the town was small; people walked everywhere {then}.|now,soon,nowadays
after|在……之后|later than an event or time|Wash your hands {after} playing outside, before dinner.|before,during,without
soon|不久|after a short time|The next train is due to arrive {soon}, in a few minutes.|ago,forever,never
since|自从|from a point in the past until now|She has lived here {since} 2018.|until,after,before
early|早的；提前|before the expected time|We arrived {early}, thirty minutes before the show.|late,afterwards,slowly
former|以前的|having held a position in the past|The {former} head teacher retired last year.|current,future,new
later|后来；之后|at a time after the one mentioned|We can discuss the problem {later}, after lunch.|earlier,now,ago
moment|片刻|a very short period of time|Wait a {moment}; I need to find my keys.|decade,year,season
forever|永远|for all time|No material object can last {forever}.|temporarily,briefly,occasionally
age|年龄；时代|the number of years a person has lived|Children must be six years of {age} to enter the programme.|height,weight,location
recently|最近|not long ago|The library opened {recently}, just last week.|long ago,never,early
dynasty|朝代；王朝|a succession of rulers from the same family|The Ming {dynasty} ruled China for nearly three centuries.|season,league,century
era|时代；纪元|a historical period with distinctive features|The invention marked the beginning of a new {era} in communication.|moment,weekday,minute
calendar|日历|a chart or system showing days, weeks and months|Mark the exam date on your {calendar}.|compass,diary,clock
period|时期；一段时间|a length of time|The economy grew during a difficult {period} of change.|size,frequency,direction
duration|持续时间|the length of time something lasts|The {duration} of the exam is exactly two hours.|frequency,quantity,location
immediately|立刻|without delay|When the alarm rang, everyone left {immediately}.|eventually,occasionally,slowly
instant|瞬间|a very brief moment|The screen went dark in an {instant}.|era,decade,season
temporary|暂时的|lasting only a limited time|The school set up a {temporary} classroom while repairs were made.|permanent,annual,former
current|当前的|existing or happening now|The {current} rules will change next year.|former,ancient,future
present|现在；当前的|the current time|At {present}, the road is closed for repairs.|night,dawn,sunset
nowadays|如今|in the modern period|{Nowadays}, many people pay with their phones rather than cash.|yesterday,ago,then
future|未来|the time that has not yet happened|The city is planning for the {future}, not the past.|present,history,age
permanent|永久的|intended to last without ending|The new exhibition is {permanent}, unlike the temporary display.|temporary,quarterly,annual
contemporary|当代的；同时代的|belonging to the present time|The museum displays {contemporary} art made by living artists.|ancient,temporary,former`
});
group(2,'度量与数量','Measurement & quantity',{
'度量相关':`dimension|尺寸；维度|a measurement such as length, width or height|The architect checked each {dimension} of the room.|speed,temperature,weight
extent|程度；范围|the degree or range of something|The survey revealed the full {extent} of the damage.|speed,frequency,angle
long|长的|measuring a great distance from end to end|The {long} bridge stretches across the entire bay.|short,wide,deep
wide|宽的|measuring a large distance from side to side|The doorway is {wide} enough for two people side by side.|narrow,deep,high
high|高的|a great distance above the ground|The shelf is too {high} for the child to reach.|low,deep,narrow
deep|深的|extending far below the surface|The lake is {deep}; divers cannot reach the bottom easily.|shallow,wide,long
angle|角度|the space between two intersecting lines|The two walls meet at a right {angle}.|dimension,distance,altitude
altitude|海拔；高度|height above sea level|At an {altitude} of 3,000 metres, the air is thin.|depth,latitude,distance
thickness|厚度|the distance between opposite surfaces of an object|The builder measured the {thickness} of the glass.|speed,weight,length
nanometre|纳米|one billionth of a metre|A molecule may be only one {nanometre} across.|millimetre,centimetre,kilometre
millimetre|毫米|one thousandth of a metre|The tiny scratch was one {millimetre} wide.|centimetre,metre,kilometre
centimetre|厘米|one hundredth of a metre|The insect is about one {centimetre} long, or ten millimetres.|nanometre,metre,kilometre
speed|速度|how fast something moves|The train reached a {speed} of 300 kilometres per hour.|distance,capacity,altitude
metre|米|a metric unit of length equal to 100 centimetres|The desk is one {metre} wide, exactly 100 centimetres.|centimetre,kilometre,millimetre
kilometre|千米|one thousand metres|The runners covered one {kilometre}, or 1,000 metres.|metre,centimetre,millimetre
foot|英尺|a unit of length equal to twelve inches|The ruler is one {foot} long, or twelve inches.|inch,yard,mile
inch|英寸|a unit of length equal to one twelfth of a foot|The gap is one {inch} wide, about 2.54 centimetres.|foot,yard,mile
mile|英里|a unit of distance of about 1.6 kilometres|The village is one {mile} away, about 1.6 kilometres.|inch,foot,yard
yard|码|a unit of length equal to three feet|The cloth measures one {yard}, exactly three feet.|inch,foot,mile
size|大小|how large or small something is|Check the {size} of the box before buying it.|speed,age,direction
low|低的|not far above the ground|The {low} ceiling makes the basement feel small.|high,deep,wide
narrow|狭窄的|not wide|Only one car can pass through the {narrow} lane at a time.|wide,large,deep
tiny|极小的|very small|The {tiny} insect was almost invisible.|enormous,wide,huge
quarter|四分之一|one of four equal parts|She ate one {quarter} of the pizza, leaving three quarters.|half,third,whole
large|大的|greater than usual in size|The family needs a {large} table for ten people.|tiny,narrow,slight
enormous|巨大的|extremely large|The {enormous} ship was taller than a building.|tiny,slight,narrow
vast|广阔的|extremely extensive in area|A {vast} desert stretches for hundreds of kilometres.|tiny,narrow,short
huge|巨大的|very large|A {huge} crowd filled the stadium.|tiny,slight,small`,
'计量单位':`square metre|平方米|a unit of area equal to a square one metre on each side|Each floor tile covers one {square metre}.|cubic metre,kilogram,litre
square kilometre|平方千米|an area of one kilometre by one kilometre|The island covers one {square kilometre}, or a million square metres.|square metre,cubic metre,hectare
acre|英亩|an area of land equal to about 4,047 square metres|The farm covers one {acre}, about 4,047 square metres.|hectare,litre,ton
hectare|公顷|an area equal to 10,000 square metres|The park covers one {hectare}, or 10,000 square metres.|acre,square metre,cubic metre
cubic metre|立方米|a unit of volume measuring one metre on each side|The tank holds one {cubic metre} of water, or 1,000 litres.|square metre,kilogram,acre
liter|升|a unit of liquid volume equal to 1,000 millilitres|The bottle holds one {liter} of juice, or 1,000 millilitres.|milliliter,gram,ton
milliliter|毫升|one thousandth of a litre|The small measuring spoon holds five {milliliters}.|liters,kilograms,tons
quart|夸脱|a liquid measure equal to one fourth of a gallon|The recipe calls for one {quart} of milk, a fourth of a gallon.|pound,acre,gram
capacity|容量；能力|the amount a container or place can hold|The stadium has a {capacity} of 40,000 spectators.|speed,frequency,angle
kilogram|千克|one thousand grams|The bag of rice weighs one {kilogram}, or 1,000 grams.|gram,milligram,microgram
gramme|克|a metric unit equal to one thousandth of a kilogram|The sample weighs one {gramme}, or 1,000 milligrams.|kilogram,microgram,ton
milligram|毫克|one thousandth of a gram|The lab balance recorded one {milligram}, or 0.001 gram.|kilogram,gram,ton
microgram|微克|one millionth of a gram|The instrument can detect one {microgram}, or 0.000001 gram.|milligram,gram,kilogram
ton|吨|a large unit of weight|The truck carried about a {ton} of gravel, roughly a thousand kilograms.|gram,milligram,microgram
pound|磅|a unit of weight equal to sixteen ounces|The package weighs one {pound}, exactly sixteen ounces.|gram,kilogram,ton`,
'数量及运算':`amount|数量；总量|how much of something there is|Reduce the {amount} of water you waste each day.|number,angle,speed
total|总数；总计|the whole amount after addition|The {total} cost includes the tickets and meals.|average,minimum,quarter
altogether|总共|in total|Five adults and three children made eight people {altogether}.|separately,rarely,partly
number|数目|how many people or things there are|The {number} of students in the class rose to forty.|amount,capacity,speed
odd|奇数的|not divisible by two without a remainder|Seven is an {odd} number.|even,negative,decimal
even|偶数的|divisible by two without a remainder|Eight is an {even} number.|odd,negative,decimal
count|数；计算|to find how many things there are|Please {count} the chairs one by one before the event.|weigh,measure,divide
plus|加|added to|Three {plus} two equals five.|minus,times,divided by
add|加；添加|to combine numbers to find their sum|To find the total, {add} the two prices together.|subtract,divide,multiply
minus|减|with an amount taken away|Ten {minus} three equals seven.|plus,times,divided by
multiply|乘|to calculate repeated addition of a number|To find the area, {multiply} length by width.|add,divide,subtract
divide|除；分开|to split a quantity into equal parts|{Divide} twelve by three to get four.|add,multiply,subtract
maximum|最大值；上限|the greatest permitted or possible amount|The lift can carry a {maximum} of ten people; eleven is unsafe.|minimum,average,quarter
minimum|最小值；下限|the smallest permitted or possible amount|The {minimum} age is 18; younger people cannot enter.|maximum,average,total
lot|大量|a large amount or number|A {lot} of people attended the festival.|bit,quarter,minimum
bit|一点儿|a small amount|Add a {bit} of salt, not a whole spoonful.|lot,ton,kilogram
slight|轻微的|small in degree|There was a {slight} increase of just one percent.|huge,enormous,major
quantity|数量|an amount or number of something|The factory produces a large {quantity} of paper each day.|quality,direction,frequency`
});
group(4,'空间与方位','Space & direction',{'空间与方位':`direction|方向|the way in which something moves or faces|The sign points in the {direction} of the station.|distance,location,size
location|位置；地点|the place where something is situated|The map shows the exact {location} of the library.|direction,speed,angle
ahead|在前方|in front or further forward|The road is blocked a few hundred metres {ahead}.|behind,below,aside
front|前面|the forward-facing part of something|The driver sits at the {front} of the bus.|back,bottom,interior
back|后面|the rear part of something|The luggage is stored at the {back} of the bus.|front,top,centre
left|左边|the side opposite the right|Turn {left} at the sign marked with a left-pointing arrow.|right,backward,upward
right|右边|the side opposite the left|Turn {right}, opposite to the left-hand path.|left,backward,upward
middle|中间|the part equally distant from both ends|Sit in the {middle} of the bench, between your two friends.|end,top,edge
east|东方|the direction where the sun rises|The sun rises in the {east}.|west,north,south
west|西方|the direction where the sun sets|The sun sets in the {west}.|east,north,south
south|南方|the direction opposite north|The compass needle points north, so the opposite way is {south}.|north,east,west
north|北方|the direction towards the North Pole|The needle of a compass points {north}.|south,east,west
here|这里|in this place|Come {here} beside me so I can show you the map.|there,elsewhere,nowhere
there|那里|in that place|The bag is over {there}, beside the far window.|here,nowhere,upward
upper|上部的|higher in position|Look at the {upper} shelf, above the lower one.|lower,central,external
cross|穿过|to go from one side to another|We must {cross} the street to reach the opposite pavement.|follow,enter,extend
alongside|在旁边|next to and parallel to something|The cyclist rode {alongside} the river, following its bank.|across,inside,above
aside|到一边|to one side|Please step {aside} to let the others pass.|forward,upward,inside
centre|中心|the point in the middle of an area|The fountain stands at the {centre} of the square.|edge,corner,base
central|中心的|located in or near the centre|The {central} station is in the middle of town.|external,remote,upper
nearby|附近的；在附近|not far away|There is a {nearby} café only two minutes away.|distant,external,remote
apart|分开地|separated by a distance|Keep the two chairs one metre {apart}.|together,inside,upstairs
upstairs|在楼上|on or towards a higher floor|The living room is downstairs; the bedrooms are {upstairs}.|downstairs,outside,nearby
downstairs|在楼下|on or towards a lower floor|We went {downstairs} from the bedroom to the ground floor.|upstairs,forward,aside
upward|向上的|moving towards a higher position|The balloon moved {upward} into the sky.|downward,backward,sideways
downward|向下的|moving towards a lower position|Water flows {downward} from the hill into the valley.|upward,forward,sideways
forward|向前的|in the direction in front|The car moved {forward} towards the gate.|backward,upward,downward
backward|向后的|in the direction behind|He stepped {backward} away from the approaching bicycle.|forward,upward,downward
towards|朝向|in the direction of something|She walked {towards} the exit to leave the building.|away from,above,inside
afterwards|后来；之后|at a later time|We ate lunch and went swimming {afterwards}.|beforehand,now,immediately before
extend|延伸；扩大|to reach or stretch further|The railway will {extend} another five kilometres north.|shrink,close,shorten
elsewhere|在别处|in another place|This shop is closed, so let's buy bread {elsewhere}.|here,nowhere,upstairs
nowhere|无处|not in any place|I searched every room, but the lost key was {nowhere} to be found.|somewhere,here,nearby
somewhere|某处|in an unspecified place|The key must be {somewhere} in this room, but I do not know where.|nowhere,here,there
distance|距离|the amount of space between two points|The {distance} between the villages is ten kilometres.|direction,speed,capacity
position|位置|the particular place where something is placed|Change the {position} of the chair so it faces the window.|speed,altitude,shape
top|顶部|the highest part of something|The flag stands at the {top} of the tower.|bottom,base,interior
bottom|底部|the lowest part of something|Sand collected at the {bottom} of the glass.|top,centre,front
base|底座；基础|the lowest supporting part of an object|A wide {base} keeps the lamp from falling over.|top,interior,edge
internal|内部的|existing inside an organisation or object|The phone's {internal} parts are hidden beneath its cover.|external,upper,nearby
external|外部的|existing or coming from outside|The building's {external} walls face the street.|internal,central,lower
interior|内部|the inside part of something|The car's {interior} has leather seats.|exterior,base,top
exterior|外部|the outside surface of something|They painted the {exterior} of the house, not its rooms.|interior,centre,base
clockwise|顺时针方向|in the direction that clock hands move|Turn the screw {clockwise}, in the same direction as the clock hands.|anticlockwise,upward,backward
compass|指南针|an instrument showing directions|The hikers used a {compass} to locate north.|calendar,ruler,thermometer`});
group(5,'颜色与形状','Colours & shapes',{'颜色':`color|颜色|the appearance of something such as red or blue|Choose the {color} of your new bicycle: red, blue or green.|shape,size,weight
red|红色的|the colour of ripe strawberries|The ripe strawberry is bright {red}.|blue,green,white
yellow|黄色的|the colour of a ripe banana|The sign is bright {yellow}, like a ripe lemon.|purple,black,blue
green|绿色的|the colour of grass|The park is covered in {green} grass.|red,pink,black
black|黑色的|the darkest colour|The ink is {black}, not white.|white,yellow,silver
white|白色的|the colour of fresh snow|The mountain was covered in {white} snow.|black,brown,purple
orange|橙色的|a colour between red and yellow|Mixing red and yellow paint makes {orange}.|purple,blue,green
brown|棕色的|the colour of soil or many tree trunks|The old tree has rough {brown} bark.|blue,pink,silver
blue|蓝色的|the colour of a clear daytime sky|The clear sky was bright {blue}.|brown,red,black
grey|灰色的|a colour between black and white|Mix black and white paint to make {grey}.|green,orange,pink
pink|粉色的|a pale shade of red|Mix red with white to make {pink}.|black,green,purple
purple|紫色的|a colour between red and blue|Mixing red and blue paint produces {purple}.|orange,green,yellow
gold|金色的；金|a shiny yellow metal or its colour|The first-place athlete received a {gold} medal.|silver,bronze,grey
silver|银色的；银|a shiny grey-white metal or its colour|The second-place athlete received a {silver} medal.|gold,bronze,brown
dark|深色的；暗的|having little light or a deep colour|The room was so {dark} that we could barely see.|bright,white,transparent
light|浅色的；明亮的|pale in colour|She chose {light} blue rather than dark blue for the wall.|dark,black,heavy`,
'形状':`shape|形状|the form or outline of something|The {shape} of the sign is a triangle.|colour,height,weight
dot|点|a small round mark|Put a {dot} above the letter i.|line,rectangle,cube
line|线|a long narrow mark|Draw a straight {line} between the two points.|dot,pyramid,sphere
circle|圆|a flat round shape with no corners|Use a compass to draw a perfect {circle}.|triangle,square,rectangle
oval|椭圆|a stretched round shape like an egg|The mirror is an {oval}, longer than it is wide.|circle,square,triangle
square|正方形|a flat shape with four equal sides and four right angles|The tile is a {square}, with all four sides the same length.|triangle,circle,oval
rectangle|长方形|a flat four-sided shape with four right angles|The door is a {rectangle}, taller than it is wide.|circle,triangle,oval
triangle|三角形|a flat shape with three sides|The sign is a {triangle} with three corners.|square,circle,rectangle
regular|规则的|having equal sides and angles in geometry|A {regular} pentagon has five equal sides and angles.|irregular,round,oval
cylinder|圆柱体|a solid shape with two parallel circular ends|A drinks can is shaped like a {cylinder}.|cube,sphere,pyramid
pyramid|金字塔形；棱锥|a solid with a base and triangular sides meeting at a point|The Egyptian monument is a {pyramid}, with sides rising to a point.|cylinder,sphere,cube
heart|心形|a shape with two rounded upper parts and a pointed bottom|The card was decorated with a red {heart}.|triangle,cube,cylinder
round|圆形的|shaped like a circle or ball|The {round} plate has no corners.|square,triangular,rectangular
cube|立方体|a solid with six equal square faces|The dice is a {cube} with six square faces.|sphere,pyramid,cylinder
sphere|球体|a perfectly round three-dimensional object|A globe is shaped like a {sphere}.|cube,cylinder,pyramid`});
group(6,'个人概况','Personal profile',{
'个人信息':`profile|个人简介|a short description of a person|The website published a {profile} of each student leader.|diary,address,certificate
name|姓名|the word by which a person is known|Write your full {name} at the top of the exam paper.|age,habit,address
age|年龄|the number of years a person has lived|The survey asks for your {age} in years.|name,talent,address
hometown|家乡|the town where someone grew up|After ten years away, she returned to her {hometown} to visit her parents.|workplace,school,neighbourhood
birthday|生日|the anniversary of the day someone was born|We celebrated her eighteenth {birthday} with a cake.|wedding,graduation,anniversary
dream|梦想|a hope or ambition for the future|Her {dream} is to become an engineer someday.|habit,diary,address
pursue|追求|to try to achieve something over time|She moved abroad to {pursue} her ambition of studying art.|abandon,avoid,forget
talent|天赋|a natural ability to do something well|He showed a remarkable {talent} for music at an early age.|habit,age,qualification
habit|习惯|a behaviour repeated regularly|Checking her phone before bed became a daily {habit}.|dream,profile,talent
diary|日记|a personal record of daily events and thoughts|She writes her private thoughts in a {diary} each evening.|calendar,biography,certificate
biography|传记|a written account of someone's life|The author spent five years researching a {biography} of the scientist.|diary,profile,novel
telephone number|电话号码|a series of digits used to call someone|Leave your {telephone number} so we can call you back.|postal code,ID number,address
postal code|邮政编码|a group of letters or numbers identifying a mail delivery area|Include the {postal code} so the parcel reaches the right district.|telephone number,ID number,name
address|地址|details of where someone lives or works|Write the street and house number in your {address}.|age,talent,telephone number
ID number|身份证号|a number used to identify a person in an official system|The registration form asks for your official {ID number} to verify your identity.|postal code,telephone number,age`,
'家庭关系':`family|家庭|a group of people related to one another|Her entire {family} gathered for the reunion, including parents and children.|team,crowd,league
couple|一对；夫妻|two people in a romantic relationship|The {couple} celebrated their twentieth wedding anniversary.|crowd,team,individual
husband|丈夫|a married man in relation to his spouse|Her {husband} and she have been married for ten years.|brother,son,father
wife|妻子|a married woman in relation to her spouse|He introduced his {wife}, whom he married last spring.|sister,mother,daughter
parent|父母之一|a person's mother or father|Each pupil must bring a {parent} or guardian to sign the form.|cousin,nephew,classmate
grandparent|祖父母之一|a parent of one's mother or father|My mother's mother is my {grandparent}.|sibling,cousin,parent
grandpa|爷爷；外公|an informal word for grandfather|Dad's father, my {grandpa}, tells stories of his childhood.|uncle,nephew,brother
grandma|奶奶；外婆|an informal word for grandmother|Mum's mother, my {grandma}, taught me to bake.|aunt,niece,sister
grandson|孙子；外孙|the son of one's child|His daughter's son is his {grandson}.|nephew,brother,uncle
granddaughter|孙女；外孙女|the daughter of one's child|Her son's daughter is her {granddaughter}.|niece,sister,aunt
twin|双胞胎之一|one of two children born at the same birth|My {twin} and I were born five minutes apart.|cousin,nephew,uncle
relative|亲属|a member of someone's family|Every {relative} attending the reunion belonged to the same extended family.|colleague,opponent,stranger
uncle|叔伯；舅舅|the brother of one's parent or the husband of one's aunt|My mother's brother is my {uncle}.|nephew,grandson,brother
aunt|姑姑；姨妈|the sister of one's parent or the wife of one's uncle|My father's sister is my {aunt}.|niece,sister,granddaughter
cousin|堂表兄弟姐妹|a child of one's aunt or uncle|My uncle's daughter is my {cousin}.|sister,niece,granddaughter
sibling|兄弟姐妹|a brother or sister|Every child in the study had at least one {sibling}, either a brother or a sister.|parent,cousin,grandparent
brother|兄弟|a male sibling|My {brother} and I have the same parents; he is two years older.|sister,uncle,nephew
sister|姐妹|a female sibling|Her {sister} is the other daughter of their parents.|brother,aunt,niece
nephew|侄子；外甥|the son of one's brother or sister|My sister's son is my {nephew}.|uncle,grandson,brother
niece|侄女；外甥女|the daughter of one's brother or sister|My brother's daughter is my {niece}.|aunt,granddaughter,sister
son|儿子|a male child of a parent|The parents welcomed their first {son}, a baby boy.|daughter,brother,nephew
daughter|女儿|a female child of a parent|Their {daughter} was born in May; she is their first child.|son,sister,niece`,
'称谓':`Mr|先生|a title used before a man's surname|The male teacher is introduced as {Mr} Chen.|Mrs,Ms,Miss
Miss|小姐|a traditional title for an unmarried woman|The invitation used {Miss} Liu, the title she prefers as an unmarried woman.|Mr,Mrs,Sir
Mrs|夫人|a traditional title for a married woman|She prefers {Mrs} Wang after her marriage.|Mr,Miss,Sir
Ms|女士|a title for a woman without specifying marital status|Use {Ms} Zhang if you do not know her marital status.|Mr,Sir,Mrs
sir|先生|a polite way to address a man|The waiter said, Excuse me, {sir}, to the male guest.|madam,miss,dear
lady|女士|a polite word for a woman|An elderly {lady} offered her seat to a child.|gentleman,boy,man
madam|女士；夫人|a polite formal way to address a woman|The clerk greeted the female customer, Good morning, {madam}.|sir,boy,gentleman
gentleman|先生；绅士|a polite term for a man|An elderly {gentleman} held the door open for the guests.|lady,girl,miss
dear|亲爱的|a term used to show affection or begin a letter|The letter began with {Dear} Grandma.|Goodbye,Hello,Mr
darling|亲爱的|a term of affection for someone loved|She whispered Good night, {darling} to her beloved child.|sir,madam,opponent
sweetie|亲爱的；小可爱|an informal affectionate name for someone|Come here, {sweetie}, said the mother affectionately.|sir,madam,supervisor
boy|男孩|a male child|The little {boy} was playing with his toy train.|girl,woman,lady
girl|女孩|a female child|The little {girl} was the youngest daughter in the family.|boy,man,gentleman`,
'生命历程':`generate|产生|to produce or create something|Solar panels {generate} electricity from sunlight.|consume,remove,destroy
bear|生育；生孩子|to give birth to a child|Some mammals {bear} a single young at a time.|adopt,raise,teach
kid|孩子|an informal word for a child|As a {kid}, I spent hours building model planes.|adult,supervisor,grandparent
baby|婴儿|a very young child|The newborn {baby} slept in a small cot.|teenager,adult,adolescent
infant|婴儿|a baby or very young child|The six-month-old {infant} cannot yet walk.|adult,teenager,adolescent
teenager|青少年|a person aged thirteen to nineteen|At fifteen, she is a {teenager}.|infant,adult,baby
adolescent|青少年|a young person developing from childhood to adulthood|An {adolescent} is going through the transition from child to adult.|infant,adult,grandparent
adult|成年人|a fully grown person|Only an {adult} aged eighteen or older may sign the contract.|infant,child,baby
mature|成熟的|fully developed or behaving like an adult|Although young, she made a {mature} decision after considering the consequences.|childish,impulsive,immature
old|年老的；老的|having lived for many years|The {old} man was ninety years old.|young,new,infant
wrinkle|皱纹|a small fold or line in skin|A deep {wrinkle} appeared beside his eye as he aged.|freckle,scar,bruise
die|死亡|to stop living|Without water, the plants will {die}.|grow,recover,bloom`
});
group(7,'社会关系与人生阶段','Relationships, education & careers',{
'婚姻关系':`gender|性别；社会性别|a social identity related to being male, female or another identity|The survey asks about age and {gender}, and allows respondents to describe their identity.|occupation,address,age
sex|生理性别|biological characteristics associated with being male or female|The biology textbook discusses the {sex} of an organism in reproduction.|age,gender,habitat
male|男性的；雄性的|relating to the sex that produces sperm in biological reproduction|In this bird species, the {male} has brighter feathers than the female.|female,young,adult
female|女性的；雌性的|relating to the sex that produces eggs in biological reproduction|The {female} bird lays eggs in the nest.|male,young,adult
man|男人|an adult male human|The {man} introduced himself as the boy's father.|woman,girl,child
woman|女人|an adult female human|The {woman} introduced herself as the child's mother.|man,boy,gentleman
fall in love|坠入爱河|to begin to feel romantic love|In the novel, the two friends gradually {fall in love} and decide to marry.|break up,retire,graduate
single|单身的|not married or in a romantic relationship|She is {single}, with no spouse or partner.|married,engaged,retired
engage|订婚；参与|to become involved or make a commitment|The two students {engage} in a debate about education.|avoid,quit,ignore
wedding|婚礼|a ceremony at which people get married|Friends gathered for the {wedding} where the couple exchanged vows.|birthday,graduation,interview
bride|新娘|a woman getting married|The {bride} wore a white dress at her wedding.|bridegroom,guest,supervisor
bridegroom|新郎|a man getting married|The {bridegroom} waited beside the bride at the ceremony.|bride,maid,guest
maid|女仆；伴娘（maid of honour）|a female domestic worker, or attendant in certain titles|In the historical novel, the {maid} cleaned the bedrooms and served tea.|manager,bridegroom,guest
marry|结婚|to become someone's spouse|They decided to {marry} after five years together.|divorce,graduate,retire
relative|亲属|someone connected by family relationship|A distant {relative} of the bride travelled from another province to attend.|colleague,opponent,supervisor`,
'求学相关':`kindergarten|幼儿园|a school or class for very young children|At age five, she attended {kindergarten} before primary school.|university,college,high school
pupil|小学生；学生|a child who attends school|Each {pupil} raised a hand to answer the primary-school teacher.|teacher,manager,supervisor
primary|初级的；小学的|relating to the first stage of education|Children usually attend {primary} school before secondary school.|senior,higher,university
junior|初级的；较低年级的|relating to a lower level or younger rank|The {junior} team consists of younger students than the senior team.|senior,adult,retired
senior|高级的；高年级的|higher in rank, age or educational level|She attends {senior} high school rather than junior high.|junior,primary,infant
middle|中间的；中学的|located between two stages or positions|After primary school and before high school, he attended {middle} school.|primary,kindergarten,university
college|学院；大学|an institution providing further or higher education|After high school, he enrolled in a community {college} to study business.|kindergarten,primary,clinic
university|大学|an institution offering degrees and research|She completed a master's degree at a research {university}.|kindergarten,primary school,hospital
graduate|毕业|to complete a course of study and receive a qualification|They will {graduate} from university next June.|enrol,apply,retire
certificate|证书|an official document showing a qualification or achievement|Each participant received a {certificate} after completing the course.|diary,profile,proposal`,
'求职相关':`apply|申请|to make a formal request for a job or place|You must {apply} for the internship before the deadline.|resign,retire,fire
qualification|资格；学历|a skill or official credential that makes someone suitable|A teaching {qualification} is required for this position.|salary,appointment,career
candidate|候选人|someone being considered for a job or election|Each {candidate} was interviewed before the company made its decision.|customer,manager,resident
employ|雇用|to give someone paid work|The factory will {employ} fifty additional workers next year.|dismiss,retire,resign
promote|晋升；促进|to raise someone to a higher position|The firm decided to {promote} her from assistant to manager.|demote,fire,replace
manager|经理|a person responsible for running a team or business|The store {manager} planned shifts and supervised the staff.|candidate,pupil,customer
supervisor|主管|someone who oversees another person's work|Ask your {supervisor} to approve the work report.|candidate,customer,opponent
career|职业生涯|a person's working life in a profession|After twenty years in medicine, she changed her {career}.|appointment,qualification,certificate
boss|老板；上司|the person in charge of someone's work|His {boss} sets his tasks and approves his holidays.|candidate,customer,partner
offer|提供；录用通知|a proposal to give someone something|The company sent a job {offer} after the final interview.|resignation,complaint,certificate
hire|雇用|to give someone a job|The hotel plans to {hire} more receptionists for summer.|fire,resign,retire
fire|解雇|to dismiss someone from a job|The company may {fire} workers for serious misconduct.|hire,promote,employ
quit|辞去；停止|to leave a job or stop doing something|He chose to {quit} his job and start a business.|hire,promote,employ
resign|辞职|to formally leave a position|The director decided to {resign} and submitted a formal letter.|apply,hire,promote
retire|退休|to stop working permanently, usually because of age|At sixty-five, he plans to {retire} after forty years of work.|apply,hire,graduate`,
'其他社会关系':`relationship|关系|a connection between people|Trust is important in any close {relationship}.|qualification,appointment,location
classmate|同班同学|a student in the same class|My {classmate} sits next to me in maths class.|colleague,supervisor,opponent
friend|朋友|a person one likes and trusts|She called her closest {friend} to share the good news.|opponent,stranger,superior
fellow|同伴；同类的|another person sharing the same situation or activity|He consulted his {fellow} students before the vote.|former,opposing,external
neighbour|邻居|a person who lives nearby|Our next-door {neighbour} watered our plants while we were away.|supervisor,opponent,customer
community|社区；群体|a group of people living in an area or sharing interests|The local {community} organised a clean-up of the park.|individual,opponent,candidate
resident|居民|a person who lives in a particular place|Every {resident} of the building received a notice about repairs.|visitor,tourist,customer
colleague|同事|a person one works with|My {colleague} and I share an office at the company.|classmate,neighbour,opponent
superior|上级|someone of higher rank or authority|She reported the issue to her {superior} at work.|subordinate,customer,opponent
partner|伙伴；合伙人|someone who shares an activity or business with another|My business {partner} and I own the café together.|opponent,customer,candidate
opponent|对手|a person competing or arguing against another|The chess player shook hands with her {opponent} after the match.|partner,teammate,supervisor`
});
group(8,'社会活动','Social activities',{
'群体与行为':`society|社会|people living together as an organised community|Education plays a central role in modern {society}.|individual,appointment,location
member|成员|a person belonging to a group|Each {member} of the club pays an annual fee.|opponent,visitor,stranger
team|团队|a group working together towards a shared goal|The football {team} practised passing before the match.|individual,crowd,opponent
league|联盟；联赛|an association of competing teams or groups|The club won its first match in the national {league}.|individual,appointment,parade
association|协会；联系|an organised group of people with a common purpose|Local teachers formed an {association} to share resources.|individual,appointment,candidate
organization|组织|a structured group working for a purpose|The charity is an {organization} that supports children.|individual,appointment,opponent
represent|代表|to speak or act on behalf of someone|She was elected to {represent} her class at the school council.|ignore,oppose,exclude
party|政党；聚会|a political group with shared aims|The political {party} announced its election programme.|team,league,crowd
join|加入|to become a member of a group|Would you like to {join} our chess club?|leave,quit,avoid
participate|参与|to take part in an activity|Students are encouraged to {participate} in the science fair.|withdraw,ignore,avoid
crowd|人群|a large number of people gathered together|A {crowd} gathered outside the stadium before the match.|individual,appointment,team
folk|人们；民间的|ordinary people, especially of a community|The village {folk} gathered to celebrate the harvest.|individual,visitor,candidate
follow|跟随；遵循|to go behind or obey directions|Please {follow} the guide through the museum.|lead,ignore,avoid
people|人们|human beings considered as a group|Thousands of {people} visited the exhibition.|objects,buildings,animals
person|人|one human being|Only one {person} may enter the lift at a time.|crowd,team,association
individual|个人；个体|a single person considered separately from a group|Each {individual} has a different opinion.|crowd,community,team
initiative|倡议；主动性|a new plan or action intended to solve a problem|The school launched an {initiative} to reduce plastic waste.|delay,obstacle,complaint
involve|涉及；使参与|to include someone or something as part of an activity|The project will {involve} students from several schools.|exclude,avoid,ignore
parade|游行|a public procession of people or vehicles|A colourful {parade} marched through the streets during the festival.|appointment,conversation,lecture
campaign|活动；运动|a series of planned actions to achieve a goal|The group began a {campaign} to encourage recycling.|conversation,appointment,ceremony
strike|罢工|an organised refusal to work in protest|Workers went on {strike} to demand fairer wages.|holiday,parade,appointment`,
'人的互动':`accompany|陪伴|to go somewhere with another person|A teacher will {accompany} the students on the trip.|abandon,avoid,ignore
bond|联系；纽带|a close emotional connection|Shared experiences formed a strong {bond} between the friends.|distance,conflict,appointment
relate|联系；理解|to show a connection between things|Try to {relate} the new concept to what you already know.|separate,ignore,exclude
connect|连接|to join or link things together|The new bridge will {connect} the two villages.|divide,separate,disconnect
comprise|由……组成|to consist of or contain particular parts|The committee will {comprise} five teachers and three students.|exclude,remove,divide
consist|由……组成（of）|to be made up of particular parts|The examination will {consist} of three sections.|exclude,include,remove
contact|联系|to communicate with someone|Please {contact} the office by email if you have questions.|avoid,ignore,leave
integrate|使融合；整合|to combine parts into a unified whole|The teacher will {integrate} technology into the lessons.|separate,exclude,remove`,
'日常交往':`greet|问候|to welcome someone with words or actions|The host stood at the door to {greet} each guest.|dismiss,ignore,avoid
hi|嗨；你好|an informal greeting|She waved and said {Hi} to her friend.|Goodbye,Farewell,Sorry
hello|你好|a word used to greet someone|He answered the telephone with {Hello}.|Goodbye,Farewell,Later
goodbye|再见|a word used when leaving someone|We waved {goodbye} as the train departed.|hello,hi,welcome
borrow|借入|to take something temporarily with permission|May I {borrow} your pen and return it after class?|lend,buy,sell
lend|借出|to give something temporarily to another person|Could you {lend} me your umbrella until tomorrow?|borrow,buy,keep
advice|建议；忠告|guidance about what someone should do|The teacher gave me some useful {advice} about revision.|complaint,appointment,proposal
suggestion|建议；提议|an idea put forward for consideration|Her {suggestion} was to meet an hour earlier.|complaint,appointment,decision
proposal|提案；建议|a formal plan submitted for consideration|The committee reviewed a {proposal} to build a new library.|conversation,appointment,complaint
meet|见面；遇见|to come together with another person|We agreed to {meet} outside the station at noon.|leave,avoid,ignore
appointment|预约|an arrangement to meet someone at a specific time|I have a doctor's {appointment} at ten tomorrow.|conversation,campaign,parade
conversation|交谈|an informal spoken exchange between people|They had a long {conversation} about their holiday plans.|appointment,parade,proposal
control|控制|to direct or regulate something|The teacher tried to {control} the noise in the classroom.|increase,ignore,release
correspond|通信；相符|to exchange written messages with someone|The students {correspond} with their pen pals by email.|compete,avoid,ignore`
});
group(9,'人体与动作','Body & actions',{
'人体部位':`body|身体|the physical structure of a person or animal|Swimming exercises almost every part of the {body}.|mind,habit,profile
head|头|the upper part of the body containing the brain and face|Wear a helmet to protect your {head} while cycling.|waist,knee,ankle
hair|头发；毛发|the threads growing from human skin or the scalp|She brushed her long {hair} before school.|skin,teeth,nails
brain|大脑|the organ inside the skull that controls thought and movement|The {brain} processes information from the senses.|heart,stomach,lung
mind|思想；心智|the part of a person that thinks and feels|Reading can help keep the {mind} active.|muscle,skeleton,skin
ear|耳朵|the organ used for hearing|She put an earphone in her left {ear}.|eye,nose,mouth
face|脸|the front of the head including eyes, nose and mouth|He washed his {face} with water after exercise.|back,waist,knee
forehead|前额|the part of the face above the eyebrows|Sweat ran down his {forehead} towards his eyes.|cheek,jaw,chin
eye|眼睛|the organ used for seeing|A grain of sand got into her {eye}, making it water.|ear,nose,mouth
eyebrow|眉毛|the line of hair above each eye|She raised one {eyebrow} in surprise.|eyelid,cheek,forehead
eyelid|眼皮|a fold of skin that covers the eye when closed|Her {eyelid} closed to protect the eye from dust.|eyebrow,cheek,jaw
nose|鼻子|the organ used for smelling|She held a flower close to her {nose} to smell it.|ear,eye,mouth
mouth|嘴|the opening used for eating and speaking|Open your {mouth} so the dentist can see your teeth.|ear,nose,eye
tooth|牙齿|a hard structure in the mouth used for biting|The dentist repaired a damaged {tooth}.|nail,finger,eyelid
tongue|舌头|the muscular organ used for tasting and speaking|The child stuck out his {tongue}.|jaw,cheek,eyebrow
jaw|下巴；颌|the bones that hold the teeth and move when chewing|He moved his {jaw} to chew the food.|wrist,ankle,knee
cheek|脸颊|either side of the face below the eye|She kissed the baby on the {cheek}.|wrist,ankle,knee
neck|脖子|the part connecting the head to the rest of the body|He wore a scarf around his {neck}.|waist,wrist,ankle
shoulder|肩膀|the part where the arm joins the upper body|She carried the bag over one {shoulder}.|ankle,knee,wrist
back|背部|the rear part of the body from shoulders to waist|His {back} hurt after carrying heavy boxes.|face,forehead,cheek
breast|胸部；乳房|the front part of the chest, especially a woman's mammary gland|In the anatomy diagram, the {breast} is shown on the front of the chest.|ankle,wrist,knee
chest|胸膛|the upper front part of the body containing the heart and lungs|The athlete took a deep breath and his {chest} expanded.|waist,ankle,knee
waist|腰|the narrow part of the body between chest and hips|The belt fits around her {waist}.|wrist,ankle,neck
arm|手臂|the upper limb from shoulder to hand|She raised her {arm} to answer the question.|leg,foot,toe
hand|手|the part at the end of the arm used to hold things|He held the pen in his right {hand}.|foot,knee,ankle
fist|拳头|a hand with fingers curled tightly inward|He clenched his {fist} in frustration.|palm,thumb,wrist
thumb|拇指|the short thick digit on the side of the hand|She gave a {thumb} up to show approval.|toe,knee,ankle
finger|手指|one of the digits on a hand|He wore a ring on his fourth {finger}.|toe,ankle,waist
nail|指甲|the hard covering at the end of a finger or toe|She broke a {nail} while opening the box.|bone,skin,eyelid
leg|腿|a limb used for standing and walking|The footballer injured his left {leg} below the knee.|arm,neck,shoulder
lap|大腿前部（坐着时）|the upper part of the thighs when sitting|The child sat on her mother's {lap}.|wrist,ankle,shoulder
knee|膝盖|the joint in the middle of the leg|He bent his {knee} to kneel down.|wrist,elbow,ankle
foot|脚|the part of the leg below the ankle|His left {foot} would not fit into the shoe.|hand,arm,shoulder
toe|脚趾|one of the digits at the end of a foot|She stubbed her big {toe} against the bed.|finger,thumb,wrist
tiptoe|脚尖；踮脚走|to walk on the tips of one's toes|They tried to {tiptoe} past the sleeping baby.|stomp,rush,jump
wrist|手腕|the joint connecting the hand to the arm|He wears a watch on his {wrist}.|ankle,knee,waist
ankle|脚踝|the joint connecting foot and leg|She twisted her {ankle} when she stepped off the curb.|wrist,elbow,shoulder
organ|器官|a body part with a particular function|The heart is an {organ} that pumps blood.|bone,muscle,skin
heart|心脏|the organ that pumps blood around the body|His {heart} beat faster after running.|lung,stomach,brain
lung|肺|an organ used for breathing|Each {lung} expands as air enters the chest.|heart,stomach,knee
stomach|胃|the organ that receives and digests food|He felt hungry because his {stomach} was empty.|lung,heart,brain
bone|骨头|a hard part of the skeleton|The X-ray showed a broken {bone} in his arm.|muscle,skin,organ
skeleton|骨骼|the framework of bones supporting the body|The museum displayed the complete {skeleton} of a dinosaur.|skin,muscle,hair
muscle|肌肉|body tissue that contracts to produce movement|Strength training can build {muscle}.|bone,skin,hair
skin|皮肤|the outer covering of the body|The dry air made her {skin} feel rough.|bone,muscle,skeleton
beard|胡须|hair growing on a man's chin and cheeks|He grew a thick {beard} over the winter.|eyebrow,eyelid,nail
joint|关节|a place where two bones meet|The elbow is a {joint} that allows the arm to bend.|muscle,organ,skin
bald|秃头的|having little or no hair on the head|He became {bald} and had no hair left on top.|hairy,dizzy,blind
dizzy|头晕的|feeling as if everything is spinning|After spinning around, she felt {dizzy}.|deaf,blind,energetic
faint|昏厥|to briefly lose consciousness|He felt so weak that he thought he might {faint}.|laugh,smile,stretch
deaf|失聪的|unable to hear or having significant hearing loss|The {deaf} student used sign language to communicate.|blind,bald,dizzy
blind|失明的|unable to see or having significant vision loss|The {blind} reader used Braille to read a book.|deaf,bald,lame
lame|跛行的（描述动物等）|unable to walk normally because of an injured leg or foot|The horse was {lame} after hurting its hoof.|blind,deaf,bald`,
'行为动作':`action|行动；动作|something that someone does|The group took {action} instead of just talking about the problem.|advice,thought,proposal
see|看见|to perceive with the eyes|From the hill, we could {see} the distant mountains.|hear,smell,taste
observe|观察|to watch something carefully|Scientists use cameras to {observe} birds without disturbing them.|ignore,avoid,hide
hear|听见|to perceive sound with the ears|We could {hear} music from the next room.|see,smell,touch
frown|皱眉|to bring the eyebrows together in displeasure or concentration|She began to {frown} when she read the disappointing results.|smile,laugh,clap
shave|剃；刮|to remove hair with a razor|He uses a razor to {shave} his beard every morning.|grow,brush,wash
laugh|笑|to make sounds expressing amusement|The comedian made the audience {laugh} with a funny joke.|cry,frown,whisper
sit|坐|to rest one's weight on the buttocks|Please {sit} on the chair while you wait.|stand,jump,run
ride|骑；乘坐|to travel on a bicycle, horse or other vehicle|He learned to {ride} a bicycle at age six.|drive,carry,push
lay|放置|to put something down flat|Please {lay} the map flat on the table.|lift,throw,bury
smile|微笑|to form a happy expression with the mouth|The photographer asked everyone to {smile} for the picture.|frown,cry,whisper
stare|盯着看|to look at something for a long time without looking away|It is rude to {stare} at someone for several minutes.|glance,ignore,blink
rush|冲；匆忙|to move very quickly, often in a hurry|We had to {rush} to catch the last train.|stroll,relax,sit
breathe|呼吸|to take air into and out of the lungs|The swimmer paused to {breathe} above the surface.|swallow,chew,whisper
bleed|流血|to lose blood from the body|The small cut began to {bleed}.|heal,stretch,clap
nod|点头|to move the head up and down in agreement|She gave a quick {nod} to show that she understood.|frown,shake,stare
lift|举起|to raise something to a higher position|Use both hands to {lift} the box off the floor.|drop,lower,bury
jump|跳|to push oneself off the ground|The athlete tried to {jump} over the high bar.|sit,crawl,slide
throw|扔；投|to send something through the air with one's hand|Please {throw} the ball to your teammate.|catch,hold,pick
bend|弯曲|to make something not straight or move one's body into a curved position|You must {bend} your knees to crouch down.|straighten,stretch,lift
blow|吹|to produce a stream of air from the mouth|She took a breath to {blow} out the candles.|swallow,chew,touch
push|推|to move something away by applying force|To open the door, {push} it away from you.|pull,lift,catch
move|移动|to change position or place|Please {move} the chair closer to the window.|freeze,stay,stop
pick|摘；挑选|to remove or select something with one's fingers|We went to the farm to {pick} strawberries.|plant,bury,throw
stretch|伸展；拉伸|to extend something to its full length|Before running, gently {stretch} your leg muscles.|bend,clap,shake
clap|拍手|to strike the palms together repeatedly|The audience began to {clap} after the performance.|nod,whisper,stare
bury|埋|to put something under the ground|The dog tried to {bury} its bone in the garden.|uncover,display,lift
pose|摆姿势|to hold a particular position for a photograph|The family agreed to {pose} for a photograph.|run,hide,whisper
kick|踢|to strike something with the foot|The player tried to {kick} the football into the goal.|throw,catch,clap
touch|触摸|to make physical contact with something|Do not {touch} the wet paint with your fingers.|stare,hear,smell
slide|滑动|to move smoothly along a surface|The drawer will {slide} open when you pull it.|jump,clap,shake
slip|滑倒；滑脱|to slide accidentally and lose one's footing|Be careful not to {slip} on the wet floor.|sit,clap,stretch
shake|摇动|to move rapidly from side to side or up and down|Please {shake} the bottle before opening it.|freeze,hold,bury
attach|附上；连接|to fasten something to another object|Please {attach} the label to the parcel.|remove,detach,discard
cast|投；投射|to throw or direct something|The setting sun {cast} long shadows across the field.|absorbed,blocked,collected
fetch|取来|to go and bring something back|Could you {fetch} my bag from the other classroom?|discard,leave,hide
skip|跳过|to omit something or move with little jumps|Do not {skip} the difficult question; try answering it first.|complete,answer,read
whisper|低声说|to speak very quietly|They had to {whisper} in the library to avoid disturbing others.|shout,yell,scream`
});
group(10,'健康与医疗','Health & medicine',{
'病因病症':`disease|疾病|a disorder that affects the body's normal functioning|The article describes a rare {disease} affecting the lungs.|injury,appointment,medicine
illness|疾病；生病|a period or condition of being unwell|She missed school for a week because of an {illness}.|holiday,appointment,operation
symptom|症状|a sign that may indicate an illness|A persistent cough can be a {symptom} of illness.|cure,medicine,diagnosis
abnormal|异常的|different from what is normal or expected|The test showed an {abnormal} result, so the doctor ordered another test.|normal,healthy,regular
injury|损伤|physical harm caused by an accident or impact|The player suffered a knee {injury} during the match.|medicine,diagnosis,cure
virus|病毒|a tiny infectious agent that reproduces inside living cells|The science lesson explained that a {virus} is not a bacterium.|herb,organ,muscle
swell|肿胀|to become larger, often because of fluid or injury|His ankle began to {swell} after the fall.|shrink,heal,straighten
pale|苍白的|having less colour than usual|She looked unusually {pale} after feeling unwell.|flushed,tanned,bright
pain|疼痛|an unpleasant physical feeling caused by injury or illness|He felt sharp {pain} when he moved his injured shoulder.|relief,energy,comfort
ache|隐痛；疼痛|a continuous dull pain|After the long walk, she had a dull {ache} in her legs.|fever,cough,bruise
sore throat|喉咙痛|pain or irritation in the throat|She had a {sore throat} and found swallowing uncomfortable.|headache,stomachache,earache
sick|生病的；恶心的|unwell or feeling likely to vomit|He stayed home because he felt {sick}.|healthy,energetic,well
flu|流感|an infectious illness commonly called influenza|Several pupils missed class with the {flu}, also known as influenza.|injury,allergy,fracture
fever|发烧|a body temperature higher than normal|The nurse measured a {fever} of 39 degrees Celsius.|cough,wound,ache
sneeze|打喷嚏|to suddenly expel air through the nose and mouth|Dust made her {sneeze} several times.|swallow,whisper,chew
physical|身体的；物理的|relating to the body rather than the mind|The programme includes {physical} exercise such as running and swimming.|mental,psychological,emotional
psychological|心理的|relating to thoughts, emotions or mental processes|The study examined the {psychological} effects of exam stress.|physical,chemical,mechanical
mental|精神的；心理的|relating to the mind|The school offers support for students' {mental} health.|physical,dental,mechanical
poison|毒物|a substance that can harm or kill if taken into the body|The warning label identified the liquid as {poison}.|medicine,water,food
severe|严重的|very serious or intense|The storm caused {severe} damage requiring major repairs.|mild,slight,minor
tobacco|烟草|the plant whose leaves are used in cigarettes and other products|The report discusses the health risks of {tobacco} use.|herb,tea,grain
cigarette|香烟|a small paper roll containing tobacco for smoking|The museum displayed an old advertisement for a {cigarette}.|capsule,pill,bandage
twist|扭伤；扭转|to turn or bend a body part awkwardly|Be careful not to {twist} your ankle on the uneven path.|straighten,stretch,clap
weak|虚弱的|having little strength or energy|After several days of illness, he felt too {weak} to walk far.|strong,energetic,healthy
burn|烧伤|an injury caused by heat, chemicals or radiation|The hot pan left a small {burn} on her hand.|bruise,fracture,cough
wound|伤口|an injury involving damaged skin or tissue|The nurse covered the open {wound} with a clean dressing.|fever,cough,allergy
affect|影响|to produce a change in someone or something|Lack of sleep can {affect} concentration in class.|ignore,avoid,prevent
allergic|过敏的|having an immune reaction to a particular substance|She is {allergic} to peanuts and avoids foods containing them.|immune,healthy,energetic
choke|窒息；噎住|to have difficulty breathing because the airway is blocked|The child began to {choke} when food blocked his airway.|sneeze,cough,whisper
cold|感冒；寒冷|a common illness affecting the nose and throat|She caught a {cold} and had a runny nose.|fracture,burn,wound
cough|咳嗽|to force air suddenly out of the lungs through the mouth|The dust made him {cough}.|swallow,chew,clap
depression|抑郁症；抑郁|a mental health condition involving persistent low mood and other symptoms|The article discusses professional support for people with {depression}.|fracture,burn,allergy
cancer|癌症|a disease involving uncontrolled growth of abnormal cells|Researchers study {cancer} to understand how abnormal cells grow.|influenza,fracture,allergy
suffer|遭受；患病|to experience pain, difficulty or illness|Some people {suffer} from chronic back pain.|recover,benefit,escape
infection|感染|the invasion of the body by disease-causing organisms|The doctor checked whether the wound showed signs of {infection}.|recovery,exercise,appointment
insomnia|失眠|difficulty falling asleep or staying asleep|Because of {insomnia}, she often lay awake for hours.|fever,allergy,fracture
lifestyle|生活方式|the way a person usually lives|The survey examined how diet and exercise form part of a person's {lifestyle}.|symptom,diagnosis,injury
hurt|疼痛；伤害|to cause or experience pain|My knee began to {hurt} after I fell.|heal,relax,recover`,
'诊治康复':`treat|治疗；对待|to provide medical care for a condition|The doctor will {treat} the injured patient.|ignore,cause,diagnose
check|检查|to examine something to make sure it is correct or safe|The nurse will {check} your temperature before the appointment.|ignore,remove,hide
examine|检查；审查|to look at something carefully to assess its condition|The doctor will {examine} the injured ankle before deciding what tests are needed.|ignore,cover,damage
X-ray|X光检查；X射线|an imaging method using radiation to show internal structures|The dentist ordered an {X-ray} to see the roots of the teeth.|massage,bandage,prescription
diagnosis|诊断|identification of a disease or condition|The tests helped the doctor reach a {diagnosis}.|prescription,recovery,appointment
massage|按摩|the rubbing or pressing of muscles for comfort or therapy|The spa offers a gentle {massage} to relax tired muscles.|X-ray,transplant,diagnosis
prescription|处方|an official instruction for medicine from an authorised clinician|The pharmacist checked the doctor's {prescription}.|diagnosis,appointment,certificate
pulse|脉搏|the rhythmic beating felt in an artery|The nurse felt the patient's {pulse} at the wrist.|temperature,weight,height
temperature|温度；体温|the degree of heat of something|The thermometer showed a body {temperature} of 37 degrees Celsius.|pulse,weight,altitude
antibiotic|抗生素|a medicine used against certain bacterial infections|The textbook explains that an {antibiotic} targets bacteria, not viruses.|painkiller,vaccine,bandage
transplant|移植|the transfer of tissue or an organ from one site or person to another|The article described a successful kidney {transplant}.|massage,X-ray,appointment
acupuncture|针灸|a practice involving insertion of thin needles into specific body points|The documentary showed an {acupuncture} session using fine needles.|massage,X-ray,transplant
operation|手术；操作|a medical procedure carried out by a surgeon|The patient was prepared for an {operation} in the operating theatre.|appointment,diagnosis,massage
clinic|诊所|a place where people receive outpatient medical care|She visited a dental {clinic} for a routine check-up.|pharmacy,library,stadium
hospital|医院|a place providing medical care, including inpatient treatment|The ambulance took him to the {hospital}.|pharmacy,library,school
surgery|外科手术|medical treatment involving an operation|The patient required {surgery} to repair the damaged joint.|massage,diagnosis,appointment
pharmacy|药房|a place where medicines are prepared or supplied|She collected her prescription from the {pharmacy}.|library,stadium,restaurant
patient|病人|a person receiving medical care|The doctor explained the results to the {patient}.|surgeon,pharmacist,visitor
ambulance|救护车|a vehicle equipped for transporting people needing medical care|An {ambulance} arrived to take the injured person to hospital.|taxi,bicycle,train
bandage|绷带|a strip of material used to cover or support an injured area|The nurse wrapped a {bandage} around the injured wrist.|capsule,pill,prescription
wheelchair|轮椅|a chair with wheels for someone who has difficulty walking|The station provides a ramp for people using a {wheelchair}.|ambulance,stretcher,crutch
ease|缓解|to make pain or difficulty less severe|The new chair helped {ease} his back discomfort.|increase,worsen,intensify
health|健康|the condition of a person's body and mind|The programme encourages habits that support good {health}.|injury,symptom,illness
recover|康复；恢复|to become well again after an illness or injury|It took several weeks for her to {recover} from the illness.|suffer,worsen,collapse
cure|治愈；疗法|to make an illness go away completely|The discovery gave hope that doctors might one day {cure} the disease.|cause,spread,worsen
medicine|药；医学|a substance used to treat illness|The label lists the ingredients of the {medicine}.|bandage,thermometer,wheelchair
pill|药片|a small solid piece of medicine|The pharmacist described the {pill} as a small round tablet.|bandage,herb,thermometer
drug|药物；毒品|a substance that changes how the body functions|Researchers tested a new {drug} for treating a disease.|bandage,wheelchair,X-ray
emergency|紧急情况|a serious unexpected situation requiring immediate action|The hospital has a department for medical {emergency} cases.|appointment,holiday,conversation
energetic|精力充沛的|full of energy and enthusiasm|After a good night's sleep, she felt {energetic}.|weak,tired,dizzy
capsule|胶囊|a small container of medicine enclosed in a dissolvable shell|The medication was supplied in a {capsule} with a soft shell.|bandage,thermometer,needle
herb|药草；香草|a plant used for flavouring or traditional remedies|The garden grows basil, a fragrant {herb}.|capsule,bandage,organ
side effect|副作用|an unintended additional effect of a medicine or treatment|The information leaflet listed drowsiness as a possible {side effect}.|diagnosis,prescription,cure
disability|残障；功能障碍|a condition that can limit activities, often in interaction with barriers|The school installed accessible ramps to support students with a {disability}.|appointment,qualification,career
ward|病房|a section of a hospital where patients receive care|The nurse worked in the children's {ward} at the hospital.|pharmacy,ambulance,clinic`
});
// A second independently authored context for especially useful or easily confused words.
const alternate={
 '1-fortnight':'The library permits borrowers to keep books for a _____, or fourteen days.',
 '1-decade':'The city introduced electric buses over the past _____, between 2015 and 2025.',
 '1-century':'The old clock has worked for more than a _____, over one hundred years.',
 '1-dusk':'The campsite grew darker at _____, just after the sun had set.',
 '1-dawn':'The fishermen set out at _____, as the sky first became light.',
 '1-barely':'The writing was so faint that I could _____ read it.',
 '1-occasionally':'Although she usually studies at home, she _____ visits the public library.',
 '1-quarterly':'Shareholders receive a _____ update every three months.',
 '1-duration':'Passengers were asked to remain seated for the _____ of the flight.',
 '1-former':'A _____ champion who no longer competes now coaches the younger players.',
 '1-contemporary':'The exhibition contrasts ancient pottery with _____ ceramic art produced this year.',
 '1-permanent':'The library will move into a _____ building rather than another short-term shelter.',
 '2-dimension':'Before ordering shelves, record each _____ of the available space.',
 '2-extent':'The photographs helped investigators assess the _____ of the flooding.',
 '2-altitude':'The mountain village lies at an _____ of 2,500 metres above sea level.',
 '2-capacity':'The hall has a seating _____ of 200 people.',
 '2-amount':'The recipe specifies the _____ of flour needed, measured by weight.',
 '2-number':'The school tracked the _____ of students who used the library each week.',
 '2-maximum':'A _____ of four passengers can sit in the vehicle; a fifth cannot enter.',
 '2-minimum':'You need a _____ of 60 marks to pass; 59 is not enough.',
 '2-slight':'There was only a _____ difference between the two readings, less than one percent.',
 '4-alongside':'A cycle path runs _____ the railway line, following it for several kilometres.',
 '4-aside':'She set the papers _____ to make room for her laptop.',
 '4-apart':'The two villages are five kilometres _____.',
 '4-extend':'The council plans to _____ the bus route to reach two additional neighbourhoods.',
 '4-elsewhere':'The hotel is fully booked, so we will have to stay _____.',
 '4-internal':'The report was for _____ staff use only, not for the public.',
 '4-external':'The team asked an _____ expert from another organisation for advice.',
 '4-interior':'The architect redesigned the _____ of the café, including its seats and lighting.',
 '4-exterior':'The _____ of the museum is made of stone, while its rooms are painted blue.',
 '4-clockwise':'Rotate the dial _____, following the movement of a clock hand.',
 '5-cylinder':'The storage tank is a _____ with two circular ends.',
 '5-sphere':'The model planet is a _____, with every point on its surface the same distance from its centre.',
 '6-pursue':'Despite the setbacks, she continued to _____ her ambition of becoming a scientist.',
 '6-talent':'The coach noticed his natural _____ for swimming.',
 '6-biography':'The book is a _____ based on interviews about the novelist’s life.',
 '6-sibling':'The form asks whether the applicant has a _____, such as a brother or sister.',
 '6-generate':'The wind farm can _____ enough electricity to supply nearby homes.',
 '6-bear':'Some plants _____ fruit in autumn; here the verb means produce.',
 '6-mature':'The student showed a _____ attitude by accepting responsibility for the mistake.',
 '7-qualification':'Applicants need a professional _____ to teach at the institution.',
 '7-candidate':'The committee interviewed each _____ for the vacant position.',
 '7-employ':'The new distribution centre will _____ several hundred local residents.',
 '7-promote':'If her performance remains strong, the company may _____ her to a senior role.',
 '7-resign':'The minister chose to _____ after announcing his decision to leave office.',
 '7-colleague':'I asked a _____ at work to cover my afternoon meeting.',
 '7-opponent':'The candidate challenged her political _____ during the debate.',
 '8-initiative':'A student-led _____ aims to plant trees around the school.',
 '8-participate':'All residents are welcome to _____ in the community discussion.',
 '8-represent':'The elected delegate will _____ the interests of her community.',
 '8-comprise':'The final report will _____ an introduction, three chapters and a conclusion.',
 '8-consist':'The meal will _____ of rice, vegetables and fish.',
 '8-integrate':'The university plans to _____ online materials into its classroom teaching.',
 '8-correspond':'The two friends continue to _____ by exchanging letters.',
 '8-borrow':'Students can _____ books from the school library and return them later.',
 '8-lend':'Could you _____ your dictionary to me until the lesson finishes?',
 '9-observe':'The pupils used binoculars to _____ the birds from a distance.',
 '9-stare':'He tried not to _____ at the strange painting for too long.',
 '9-frown':'The teacher began to _____ when the class ignored her instructions.',
 '9-attach':'Please _____ a copy of your receipt to the application form.',
 '9-fetch':'I left my notebook upstairs. Could you _____ it for me?',
 '9-whisper':'During the film, they had to _____ so nobody else could hear.',
 '10-symptom':'A headache may be a _____ rather than a disease itself.',
 '10-abnormal':'The instrument produced an _____ reading outside the expected range.',
 '10-severe':'The region suffered _____ flooding, damaging hundreds of buildings.',
 '10-affect':'Changes in temperature can _____ the growth of plants.',
 '10-insomnia':'The character struggled with _____ and could not fall asleep at night.',
 '10-diagnosis':'After the examination, the specialist explained the _____ to the patient.',
 '10-prescription':'The pharmacy requires a valid _____ for that medicine.',
 '10-recover':'The injured athlete hopes to _____ before returning to competition.',
 '10-ease':'The new transport service may _____ the pressure on crowded buses.',
 '10-side effect':'The patient information leaflet describes an unwanted _____ of the treatment.',
 '10-ward':"The children's _____ has beds for young hospital patients."
};
const normalize=s=>s.toLowerCase().trim();
const raw=groups.flatMap(g=>Object.entries(g.sections).flatMap(([section,value])=>value.split('\n').map(line=>{
 const [word,meaning,definition,sentence,wrong]=line.split('|');
 return {word,meaning,definition,sentence,wrong:wrong.split(','),section,topicId:g.id,title:g.title,domain:`Group ${g.id} · ${g.en}`,band:3,id:`group${g.id}-${normalize(word).replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')}`};
})));
const dictionary=new Map();for(const r of raw){if(!dictionary.has(normalize(r.word)))dictionary.set(normalize(r.word),r)}
const lookup=(w,r)=>raw.find(x=>x.topicId===r.topicId&&normalize(x.word)===normalize(w))||dictionary.get(normalize(w));
function wrongDefinitions(r){const answer=normalize(r.definition),result=[];const push=x=>{if(x&&normalize(x.definition)!==answer&&!result.some(d=>normalize(d)===normalize(x.definition)))result.push(x.definition)};for(const w of r.wrong)push(lookup(w,r));for(const x of raw.filter(x=>x.topicId===r.topicId&&x.section===r.section&&x!==r))if(result.length<3)push(x);return result.slice(0,3)}
const variants={'gramme':['gram'],'color':['colour'],'grey':['gray'],'goodbye':['bye'],'metre':['meter'],'kilometre':['kilometer'],'centimetre':['centimeter'],'millimetre':['millimeter'],'nanometre':['nanometer'],'liter':['litre'],'milliliter':['millilitre'],'centre':['center'],'neighbour':['neighbor'],'organization':['organisation']};
const topicWords=raw.map(r=>{
 const surface=r.sentence.match(/\{([^{}]+)\}/)[1],blank=r.sentence.replace(/\{[^{}]+\}/,'_____');
 const al=alternate[`${r.topicId}-${normalize(r.word)}`];
 // Alternate contexts must use the same sense and grammatical form. Bear's fruit example is a separate sense, so keep the birth-context cloze.
 const cloze=al&&r.word!=='bear'?al:blank;
 const fillAnswer=al&&r.word!=='bear'?r.word:surface;
 const cap=(w)=>fillAnswer[0]===fillAnswer[0].toUpperCase()&&fillAnswer[0]!==fillAnswer[0].toLowerCase()?w[0].toUpperCase()+w.slice(1):w;
 const explain=`${r.word}${variants[r.word]?' ('+variants[r.word].join(', ')+')':''}: ${r.definition}. ${r.meaning}。例句：${r.sentence.replace(/[{}]/g,'')}`;
 const make=(kind,passage,prompt,answer,distractors)=>({id:r.id+'-'+kind,word:r.word,kind,passage,prompt,answer,distractors,explanation:explain});
 const source=`Pathless 原创语境 · Group ${r.topicId} ${r.title} / ${r.section}`;
 return {...r,aliases:variants[r.word]||[],source,kind:'topic',group:r.id,passages:[r.sentence,cloze],questions:[
 make('synonym',r.sentence,`In the sentence above, what does ${surface} mean?`,r.definition,wrongDefinitions(r)),
 make('fill',cloze,'Which word or phrase best completes the sentence?',fillAnswer,r.wrong.map(cap)),
 make('definition','',`Which word or phrase means: ${r.definition}?`,r.word,r.wrong)
 ]};
});
const weekly=(window.PathlessWeeklyVocab||[]).map(r=>({...r,topicId:3,section:['addition','consequence','effect','expand','impact','improve','outcome','output','progress','remain','remove','restore','result','same','differ','than','mount'].includes(r.word)?'变化的结果或产物':'变化的状态或过程'}));
window.PathlessTopicGroups=[...groups.map(g=>({id:g.id,title:g.title,en:g.en,sections:Object.keys(g.sections),words:topicWords.filter(w=>w.topicId===g.id)})),{id:3,title:'变化相关',en:'Change & outcomes',sections:['变化的状态或过程','变化的结果或产物'],words:weekly}].sort((a,b)=>a.id-b.id);
window.PathlessTopicVocab=topicWords;
window.PathlessTopicRaw=groups;
})();
