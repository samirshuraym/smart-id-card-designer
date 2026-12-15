import { DEFAULT_CARD_HEIGHT_MM, DEFAULT_CARD_WIDTH_MM, FIELD_KEYS } from '../constants';
import type { CardGeometry, CardTemplate, DecorativeStyle, FieldKey, ImageBox, TextFieldStyle } from '../types';

const FIELD_LABELS: Record<FieldKey, { ar: string; en: string }> = {
  nameAr: { ar: 'الاسم', en: 'Name' },
  nameEn: { ar: 'الاسم', en: 'Name' },
  studentId: { ar: 'رقم الطالب', en: 'Student ID' },
  department: { ar: 'القسم', en: 'Department' },
  course: { ar: 'البرنامج', en: 'Program' },
  supervisor: { ar: 'المشرف', en: 'Supervisor' },
  enrollmentDate: { ar: 'التسجيل', en: 'Enrolled' },
  expiryDate: { ar: 'الانتهاء', en: 'Expires' },
  status: { ar: 'الحالة', en: 'Status' },
  orgNameAr: { ar: '', en: '' },
  orgNameEn: { ar: '', en: '' },
  orgDirector: { ar: 'المدير', en: 'Director' },
  orgSupervisor: { ar: 'المشرف', en: 'Supervisor' },
  address: { ar: '', en: '' },
  phone: { ar: '', en: '' },
  email: { ar: '', en: '' },
  website: { ar: '', en: '' },
};

type StyleOverrides = Partial<Record<FieldKey, Partial<TextFieldStyle>>>;
interface Boxes { logo?: ImageBox; signature?: ImageBox; stamp?: ImageBox; qr?: ImageBox; }
function box(x: number, y: number, w: number, h: number, visible = true): ImageBox { return { x, y, w, h, visible }; }
function baseStyle(key: FieldKey): TextFieldStyle {
  return { x:2,y:2,w:20,h:5,fontSize:3,color:'#17243B',align:'start',weight:400,visible:false,maxLines:1,font:'auto',labelAr:FIELD_LABELS[key].ar,labelEn:FIELD_LABELS[key].en,showLabel:false };
}
function styles(overrides: StyleOverrides): Record<FieldKey, TextFieldStyle> {
  const result = {} as Record<FieldKey, TextFieldStyle>;
  for (const key of FIELD_KEYS) { result[key] = { ...baseStyle(key), ...(overrides[key] ?? {}) }; }
  return result;
}
function geometry(decorative: DecorativeStyle, colors: Omit<CardGeometry,'fields'|'logo'|'signature'|'stamp'|'qr'|'decorative'>, overrides: StyleOverrides, boxes: Boxes = {}, backgroundImage?: string): CardGeometry {
  return { ...colors, decorative, fields: styles(overrides), logo: boxes.logo ?? box(3,3,12,10), signature: boxes.signature ?? box(42,47,14,5), stamp: boxes.stamp ?? box(58,46,10,7), qr: boxes.qr ?? box(74,32,9,9), ...(backgroundImage ? { backgroundImage } : {}) };
}
function template(id: string, names: { en: string; ar: string; descEn: string; descAr: string }, cardGeometry: CardGeometry): CardTemplate {
  return { id, name:names.en, nameAr:names.ar, description:names.descEn, descriptionAr:names.descAr, widthMm:DEFAULT_CARD_WIDTH_MM, heightMm:DEFAULT_CARD_HEIGHT_MM, orientation:'landscape', isCustom:false, geometry: cardGeometry };
}

const classicFields = (accent:string, text:string, muted:string, headerText='#FFFFFF', headerMuted='#D7E6FA') => ({
  orgNameAr:{x:19,y:3,w:36,h:6,fontSize:4.4,weight:700,visible:true,font:'arabic' as const,color:headerText},
  orgNameEn:{x:19,y:9,w:36,h:4,fontSize:2.9,visible:true,font:'latin' as const,color:headerMuted},
  orgDirector:{x:57,y:3,w:25,h:4,fontSize:2.5,visible:true,align:'end' as const,color:headerMuted},
  orgSupervisor:{x:57,y:8,w:25,h:4,fontSize:2.5,visible:true,align:'end' as const,color:headerMuted},
  nameAr:{x:3,y:19,w:49,h:8,fontSize:5.4,weight:700,visible:true,font:'arabic' as const,color:text,maxLines:2 as const},
  nameEn:{x:3,y:27,w:49,h:6,fontSize:3.5,visible:true,font:'latin' as const,color:muted,maxLines:2 as const},
  studentId:{x:55,y:20,w:27,h:7,fontSize:4.8,weight:700,visible:true,align:'end' as const,font:'latin' as const,color:accent},
  department:{x:3,y:35,w:25,h:5,fontSize:3,visible:true,color:text},
  course:{x:30,y:35,w:25,h:5,fontSize:3,visible:true,color:text},
  supervisor:{x:57,y:35,w:25,h:5,fontSize:3,visible:true,align:'end' as const,color:text},
  enrollmentDate:{x:3,y:41,w:25,h:5,fontSize:2.8,visible:true,font:'latin' as const,color:muted},
  expiryDate:{x:30,y:41,w:25,h:5,fontSize:2.8,visible:true,font:'latin' as const,color:muted},
  status:{x:57,y:41,w:25,h:5,fontSize:2.8,visible:true,align:'end' as const,color:accent},
  address:{x:3,y:48,w:48,h:4,fontSize:2.2,visible:true,color:muted,maxLines:2 as const},
  phone:{x:53,y:48,w:29,h:4,fontSize:2.2,visible:true,align:'end' as const,color:muted,font:'latin' as const},
});
const centeredFields = (text:string, muted:string, gold:string) => ({
  orgNameAr:{x:10,y:13,w:66,h:6,fontSize:4.5,weight:700,visible:true,align:'center' as const,font:'arabic' as const,color:gold},
  orgNameEn:{x:10,y:19,w:66,h:4,fontSize:2.8,visible:true,align:'center' as const,font:'latin' as const,color:muted},
  nameAr:{x:9,y:26,w:68,h:8,fontSize:5.8,weight:700,visible:true,align:'center' as const,font:'arabic' as const,color:text,maxLines:2 as const},
  nameEn:{x:9,y:33,w:68,h:5,fontSize:3.2,visible:true,align:'center' as const,font:'latin' as const,color:gold,maxLines:2 as const},
  studentId:{x:11,y:40,w:30,h:5,fontSize:4,weight:700,visible:true,font:'latin' as const,color:text},
  status:{x:45,y:40,w:30,h:5,fontSize:3.2,visible:true,align:'end' as const,color:gold},
  department:{x:11,y:45,w:30,h:4,fontSize:2.7,visible:true,color:muted},
  course:{x:45,y:45,w:30,h:4,fontSize:2.7,visible:true,align:'end' as const,color:muted},
  address:{x:11,y:50,w:48,h:3,fontSize:2,visible:true,color:muted,maxLines:1 as const},
  phone:{x:60,y:50,w:25,h:3,fontSize:2,visible:true,align:'end' as const,color:muted,font:'latin' as const},
});
const sidebarFields = (accent:string, text:string, muted:string) => ({
  orgNameAr:{x:27,y:4,w:38,h:6,fontSize:4,weight:700,visible:true,font:'arabic' as const,color:text},
  orgNameEn:{x:27,y:10,w:38,h:4,fontSize:2.7,visible:true,font:'latin' as const,color:muted},
  orgDirector:{x:66,y:4,w:16,h:4,fontSize:2.2,visible:true,align:'end' as const,color:muted},
  orgSupervisor:{x:66,y:9,w:16,h:4,fontSize:2.2,visible:true,align:'end' as const,color:muted},
  nameAr:{x:27,y:19,w:40,h:8,fontSize:5.1,weight:700,visible:true,font:'arabic' as const,color:text,maxLines:2 as const},
  nameEn:{x:27,y:26,w:40,h:5,fontSize:3.2,visible:true,font:'latin' as const,color:muted,maxLines:2 as const},
  studentId:{x:68,y:19,w:14,h:8,fontSize:4.2,weight:700,visible:true,align:'center' as const,font:'latin' as const,color:accent},
  department:{x:27,y:34,w:26,h:5,fontSize:2.8,visible:true,color:text},
  course:{x:55,y:34,w:27,h:5,fontSize:2.8,visible:true,color:text},
  supervisor:{x:27,y:40,w:26,h:5,fontSize:2.8,visible:true,color:text},
  enrollmentDate:{x:55,y:40,w:27,h:5,fontSize:2.7,visible:true,font:'latin' as const,color:muted},
  expiryDate:{x:27,y:46,w:26,h:5,fontSize:2.7,visible:true,font:'latin' as const,color:muted},
  status:{x:55,y:46,w:27,h:5,fontSize:2.7,visible:true,color:accent},
  address:{x:27,y:51,w:40,h:2.5,fontSize:1.9,visible:true,color:muted},
  phone:{x:68,y:51,w:14,h:2.5,fontSize:1.9,visible:true,align:'end' as const,color:muted,font:'latin' as const},
});

export const builtInTemplates: CardTemplate[] = [
  template('modern-academic',{en:'Modern Academic',ar:'أكاديمي حديث',descEn:'Clean white layout with a strong brand header.',descAr:'تصميم أبيض نظيف مع ترويسة بارزة.'},geometry('modern',{background:'#FFFFFF',surface:'#FFFFFF',accent:'#1D4E89',secondaryAccent:'#D4A437',text:'#17243B',mutedText:'#5A6B85',border:'#D8E0EA',useBrand:true},classicFields('#1D4E89','#17243B','#5A6B85','#17243B','#5A6B85'),{logo:box(3,3,14,12),qr:box(74,31,9,9)})),
  template('luxury-emerald',{en:'Luxury Emerald and Gold',ar:'زمردي فاخر وذهبي',descEn:'Deep emerald card with gold rules and centered details.',descAr:'بطاقة زمردية داكنة بلمسات ذهبية وتفاصيل متوسطة.'},geometry('luxury',{background:'#08251F',surface:'#0F3A32',accent:'#C9A227',secondaryAccent:'#E6C666',text:'#F7F2E4',mutedText:'#CFC7B2',border:'#C9A227',useBrand:false},centeredFields('#F7F2E4','#CFC7B2','#E6C666'),{logo:box(36,3,13,10),qr:box(75,3,8,8),signature:box(40,47,12,5),stamp:box(54,46,9,7)})),
  template('navy-professional',{en:'Navy Blue Professional',ar:'كحلي احترافي',descEn:'Structured navy and white layout for institutions.',descAr:'تصميم كحلي منظم مناسب للمؤسسات.'},geometry('navy',{background:'#F5F8FC',surface:'#FFFFFF',accent:'#123A63',secondaryAccent:'#5B8DEF',text:'#102439',mutedText:'#5C7188',border:'#CBD8E6',useBrand:true},classicFields('#123A63','#102439','#5C7188','#FFFFFF','#D7E6FA'),{logo:box(3,3,12,10),qr:box(74,33,9,9),signature:box(43,48,12,4),stamp:box(57,47,9,6)})),
  template('minimal-white',{en:'Minimal White',ar:'أبيض بسيط',descEn:'Light, quiet layout with fine separators.',descAr:'تصميم فاتح هادئ بفواصل دقيقة.'},geometry('minimal',{background:'#FFFFFF',surface:'#FFFFFF',accent:'#1D4E89',secondaryAccent:'#9CA3AF',text:'#111827',mutedText:'#6B7280',border:'#E5E7EB',useBrand:true},{...classicFields('#1D4E89','#111827','#6B7280','#111827','#6B7280'),orgNameAr:{x:15,y:3,w:40,h:6,fontSize:4,weight:600,visible:true,font:'arabic' as const,color:'#111827'},orgNameEn:{x:15,y:9,w:40,h:4,fontSize:2.7,visible:true,font:'latin' as const,color:'#6B7280'}},{logo:box(3,3,10,9),qr:box(72,33,11,11),signature:box(42,49,13,4),stamp:box(57,48,9,6)})),
  template('islamic-geometric',{en:'Islamic Geometric',ar:'هندسي إسلامي',descEn:'Code-drawn geometric pattern with refined typography.',descAr:'نمط هندسي مرسوم بالكود مع تنسيق أنيق.'},geometry('geometric',{background:'#F8F4E9',surface:'#FFFFFF',accent:'#0E6A5B',secondaryAccent:'#C89B3C',text:'#173B34',mutedText:'#5C7068',border:'#C89B3C',useBrand:false},{...classicFields('#0E6A5B','#173B34','#5C7068','#173B34','#5C7068'),studentId:{x:55,y:18,w:12,h:8,fontSize:4,weight:700,visible:true,align:'center' as const,font:'latin' as const,color:'#0E6A5B'}},{logo:box(3,3,11,10),qr:box(73,15,10,10),signature:box(39,49,12,4),stamp:box(53,48,9,6)})),
  template('modern-colorful',{en:'Modern Colorful',ar:'عصري ملون',descEn:'Bold brand blocks with a contemporary feel.',descAr:'كتل لونية جريئة بطابع عصري.'},geometry('colorful',{background:'#FFFFFF',surface:'#F6F8FC',accent:'#1D4E89',secondaryAccent:'#D4A437',text:'#162032',mutedText:'#5D6B82',border:'#E3E8F0',useBrand:true},sidebarFields('#1D4E89','#162032','#5D6B82'),{logo:box(3,3,14,11),qr:box(70,40,12,12),signature:box(42,49,13,4),stamp:box(56,48,9,6)})),

  // School (7)
  template('school-sky',{en:'School Sky Blue',ar:'مدرسي أزرق سماوي',descEn:'Friendly school card with clear header.',descAr:'بطاقة مدرسية ودودة بترويسة واضحة.'},geometry('modern',{background:'#F8FCFF',surface:'#FFFFFF',accent:'#2B7BBB',secondaryAccent:'#F4B400',text:'#16324F',mutedText:'#5F7288',border:'#D7E6F5',useBrand:true},classicFields('#2B7BBB','#16324F','#5F7288','#16324F','#5F7288'),{logo:box(3,3,14,12),qr:box(74,31,9,9)})),
  template('school-green',{en:'School Green',ar:'مدرسي أخضر',descEn:'Fresh green style for schools.',descAr:'نمط أخضر منعش للمدارس.'},geometry('navy',{background:'#F4FBF7',surface:'#FFFFFF',accent:'#1F8A5B',secondaryAccent:'#A7D7A8',text:'#153B2E',mutedText:'#5E7A6E',border:'#CFE6D8',useBrand:true},classicFields('#1F8A5B','#153B2E','#5E7A6E','#FFFFFF','#E8F7EF'),{logo:box(3,3,12,10),qr:box(74,33,9,9)})),
  template('school-sunrise',{en:'School Sunrise',ar:'مدرسي شروق',descEn:'Warm and friendly school identity.',descAr:'هوية مدرسية دافئة وودودة.'},geometry('colorful',{background:'#FFFDF7',surface:'#FFFFFF',accent:'#F59E0B',secondaryAccent:'#FB7185',text:'#3B2F2F',mutedText:'#7A6A63',border:'#F5E6C8',useBrand:true},sidebarFields('#D97706','#3B2F2F','#7A6A63'),{logo:box(3,3,14,11),qr:box(70,40,12,12)})),
  template('school-classic',{en:'School Classic',ar:'مدرسي كلاسيك',descEn:'Traditional school layout with clean lines.',descAr:'تصميم مدرسي تقليدي بخطوط واضحة.'},geometry('minimal',{background:'#FFFFFF',surface:'#FFFFFF',accent:'#2C5282',secondaryAccent:'#B7791F',text:'#1A365D',mutedText:'#718096',border:'#E2E8F0',useBrand:true},{...classicFields('#2C5282','#1A365D','#718096','#1A365D','#718096')},{logo:box(3,3,10,9),qr:box(72,33,11,11)})),
  template('school-notebook',{en:'School Notebook',ar:'مدرسي دفتر',descEn:'Light playful card for students.',descAr:'بطاقة طلابية خفيفة ومرحة.'},geometry('modern',{background:'#FFFEFA',surface:'#FFFFFF',accent:'#3B82F6',secondaryAccent:'#F97316',text:'#1F2937',mutedText:'#6B7280',border:'#E5E7EB',useBrand:true},classicFields('#2563EB','#1F2937','#6B7280','#1F2937','#6B7280'),{logo:box(3,3,14,12),qr:box(74,31,9,9)})),
  template('school-badge',{en:'School Badge',ar:'مدرسي شارة',descEn:'Badge-like colorful school card.',descAr:'بطاقة مدرسية بأسلوب الشارة.'},geometry('colorful',{background:'#FFFFFF',surface:'#F8FAFC',accent:'#0EA5A4',secondaryAccent:'#F59E0B',text:'#134E4A',mutedText:'#5F7C7A',border:'#D7ECEA',useBrand:true},sidebarFields('#0F766E','#134E4A','#5F7C7A'),{logo:box(3,3,14,11),qr:box(70,40,12,12)})),
  template('school-ai-bg',{en:'School AI Background',ar:'مدرسي بخلفية AI',descEn:'School card with a locally generated AI-style background.',descAr:'بطاقة مدرسية مع خلفية زخرفية مولدة محليًا.'},geometry('modern',{background:'#EAF3FF',surface:'#FFFFFF',accent:'#1D4E89',secondaryAccent:'#4F86D1',text:'#16324F',mutedText:'#4F6278',border:'#C9DAEE',useBrand:true},classicFields('#1D4E89','#16324F','#35516D','#16324F','#35516D'),{logo:box(3,3,14,12),qr:box(74,31,9,9)},'/template-bg/school-blue.svg')),

  // University (8)
  template('university-royal',{en:'University Royal',ar:'جامعي ملكي',descEn:'Royal academic style for universities.',descAr:'نمط أكاديمي ملكي للجامعات.'},geometry('navy',{background:'#F7F9FC',surface:'#FFFFFF',accent:'#1E3A8A',secondaryAccent:'#C4A24C',text:'#172554',mutedText:'#64748B',border:'#CBD5E1',useBrand:true},classicFields('#1E3A8A','#172554','#64748B','#FFFFFF','#E2E8F0'),{logo:box(3,3,12,10),qr:box(74,33,9,9)})),
  template('university-emerald',{en:'University Emerald',ar:'جامعي زمردي',descEn:'Elegant university card in emerald.',descAr:'بطاقة جامعية أنيقة باللون الزمردي.'},geometry('luxury',{background:'#0A2E28',surface:'#124038',accent:'#C9A227',secondaryAccent:'#E6C666',text:'#F6F3E8',mutedText:'#D5CCB6',border:'#C9A227',useBrand:false},centeredFields('#F6F3E8','#D5CCB6','#E6C666'),{logo:box(36,3,13,10),qr:box(75,3,8,8)})),
  template('university-maroon',{en:'University Maroon',ar:'جامعي عنابي',descEn:'Classic maroon academic identity.',descAr:'هوية جامعية كلاسيكية باللون العنابي.'},geometry('navy',{background:'#FBF7F7',surface:'#FFFFFF',accent:'#7A1F2B',secondaryAccent:'#C9A24A',text:'#3F1D22',mutedText:'#7C6B6D',border:'#E8D8D9',useBrand:false},classicFields('#7A1F2B','#3F1D22','#7C6B6D','#FFFFFF','#F6EAEA'),{logo:box(3,3,12,10),qr:box(74,33,9,9)})),
  template('university-slate',{en:'University Slate',ar:'جامعي رمادي',descEn:'Neutral modern university card.',descAr:'بطاقة جامعية عصرية محايدة.'},geometry('minimal',{background:'#FFFFFF',surface:'#FFFFFF',accent:'#334155',secondaryAccent:'#94A3B8',text:'#0F172A',mutedText:'#64748B',border:'#E2E8F0',useBrand:true},{...classicFields('#334155','#0F172A','#64748B','#0F172A','#64748B')},{logo:box(3,3,10,9),qr:box(72,33,11,11)})),
  template('university-gold',{en:'University Gold',ar:'جامعي ذهبي',descEn:'Premium university style with gold accents.',descAr:'نمط جامعي فاخر بلمسات ذهبية.'},geometry('luxury',{background:'#1C2430',surface:'#263244',accent:'#D4AF37',secondaryAccent:'#F3D77A',text:'#F8F5EC',mutedText:'#D1C9B6',border:'#D4AF37',useBrand:false},centeredFields('#F8F5EC','#D1C9B6','#F3D77A'),{logo:box(36,3,13,10),qr:box(75,3,8,8)})),
  template('university-teal',{en:'University Teal',ar:'جامعي تركواز',descEn:'Fresh academic teal design.',descAr:'تصميم أكاديمي تركوازي منعش.'},geometry('modern',{background:'#F4FBFA',surface:'#FFFFFF',accent:'#0F766E',secondaryAccent:'#14B8A6',text:'#134E4A',mutedText:'#5F7C7A',border:'#CCECE8',useBrand:true},classicFields('#0F766E','#134E4A','#5F7C7A','#134E4A','#5F7C7A'),{logo:box(3,3,14,12),qr:box(74,31,9,9)})),
  template('university-indigo',{en:'University Indigo',ar:'جامعي نيلي',descEn:'Modern indigo university card.',descAr:'بطاقة جامعية عصرية باللون النيلي.'},geometry('colorful',{background:'#F8FAFF',surface:'#FFFFFF',accent:'#4338CA',secondaryAccent:'#818CF8',text:'#1E1B4B',mutedText:'#6366A1',border:'#DDE1FF',useBrand:true},sidebarFields('#4338CA','#1E1B4B','#6366A1'),{logo:box(3,3,14,11),qr:box(70,40,12,12)})),
  template('university-ai-bg',{en:'University AI Background',ar:'جامعي بخلفية AI',descEn:'University card with a locally generated decorative background.',descAr:'بطاقة جامعية مع خلفية زخرفية مولدة محليًا.'},geometry('navy',{background:'#10284A',surface:'#163A63',accent:'#D4AF37',secondaryAccent:'#7FA7D8',text:'#F8FAFC',mutedText:'#D6E2F2',border:'#D4AF37',useBrand:false},classicFields('#F3D77A','#F8FAFC','#D6E2F2','#FFFFFF','#E5EDF8'),{logo:box(3,3,12,10),qr:box(74,33,9,9)},'/template-bg/university-navy.svg')),

  // Formal (8)
  template('formal-cream',{en:'Formal Cream',ar:'رسمي كريمي',descEn:'Warm formal card for official use.',descAr:'بطاقة رسمية دافئة للاستخدام المؤسسي.'},geometry('minimal',{background:'#FBF8F3',surface:'#FFFFFF',accent:'#7C5A3A',secondaryAccent:'#C8A97A',text:'#3F2F23',mutedText:'#7A6A5C',border:'#E7DCCB',useBrand:false},{...classicFields('#7C5A3A','#3F2F23','#7A6A5C','#3F2F23','#7A6A5C')},{logo:box(3,3,10,9),qr:box(72,33,11,11)})),
  template('formal-silver',{en:'Formal Silver',ar:'رسمي فضي',descEn:'Clean silver corporate look.',descAr:'مظهر مؤسسي فضي نظيف.'},geometry('minimal',{background:'#F8FAFC',surface:'#FFFFFF',accent:'#475569',secondaryAccent:'#94A3B8',text:'#1E293B',mutedText:'#64748B',border:'#DDE5EE',useBrand:true},{...classicFields('#475569','#1E293B','#64748B','#1E293B','#64748B')},{logo:box(3,3,10,9),qr:box(72,33,11,11)})),
  template('formal-burgundy',{en:'Formal Burgundy',ar:'رسمي عنابي',descEn:'Formal burgundy for certificates and IDs.',descAr:'تصميم رسمي عنابي للبطاقات والمعرفات.'},geometry('navy',{background:'#FBF6F6',surface:'#FFFFFF',accent:'#7F1D1D',secondaryAccent:'#D6A3A3',text:'#3F1A1A',mutedText:'#7A6060',border:'#ECDDDD',useBrand:false},classicFields('#7F1D1D','#3F1A1A','#7A6060','#FFFFFF','#F8EAEA'),{logo:box(3,3,12,10),qr:box(74,33,9,9)})),
  template('formal-forest',{en:'Formal Forest',ar:'رسمي أخضر داكن',descEn:'Serious green formal identity.',descAr:'هوية رسمية خضراء وقورة.'},geometry('navy',{background:'#F6FAF7',surface:'#FFFFFF',accent:'#1F4D3A',secondaryAccent:'#8FB59D',text:'#173528',mutedText:'#607A6D',border:'#D7E6DC',useBrand:false},classicFields('#1F4D3A','#173528','#607A6D','#FFFFFF','#EAF5EE'),{logo:box(3,3,12,10),qr:box(74,33,9,9)})),
  template('formal-navy-gold',{en:'Formal Navy Gold',ar:'رسمي كحلي ذهبي',descEn:'Classic official navy and gold.',descAr:'كحلي وذهبي رسمي كلاسيكي.'},geometry('luxury',{background:'#111C2E',surface:'#1A2940',accent:'#D4AF37',secondaryAccent:'#F0D98A',text:'#F8F6F0',mutedText:'#D2CCBE',border:'#D4AF37',useBrand:false},centeredFields('#F8F6F0','#D2CCBE','#F0D98A'),{logo:box(36,3,13,10),qr:box(75,3,8,8)})),
  template('formal-steel',{en:'Formal Steel',ar:'رسمي فولاذي',descEn:'Strong steel-blue professional card.',descAr:'بطاقة مهنية بلون أزرق فولاذي.'},geometry('modern',{background:'#F7FAFC',surface:'#FFFFFF',accent:'#2C5282',secondaryAccent:'#63B3ED',text:'#1A365D',mutedText:'#5A7184',border:'#D8E4F0',useBrand:true},classicFields('#2C5282','#1A365D','#5A7184','#1A365D','#5A7184'),{logo:box(3,3,14,12),qr:box(74,31,9,9)})),
  template('formal-brown',{en:'Formal Brown',ar:'رسمي بني',descEn:'Classic brown institutional card.',descAr:'بطاقة مؤسسية بنيّة كلاسيكية.'},geometry('colorful',{background:'#FCFAF7',surface:'#FFFFFF',accent:'#6B4F3A',secondaryAccent:'#C9A27C',text:'#3E2F25',mutedText:'#7B6A5D',border:'#E8DDD1',useBrand:false},sidebarFields('#6B4F3A','#3E2F25','#7B6A5D'),{logo:box(3,3,14,11),qr:box(70,40,12,12)})),
  template('formal-ai-bg',{en:'Formal AI Background',ar:'رسمي بخلفية AI',descEn:'Formal card with locally generated ornamental background.',descAr:'بطاقة رسمية مع خلفية زخرفية مولدة محليًا.'},geometry('minimal',{background:'#FBF7F0',surface:'#FFFFFF',accent:'#7C5A3A',secondaryAccent:'#B98B5E',text:'#3F2F23',mutedText:'#7A6A5C',border:'#E7DCCB',useBrand:false},{...classicFields('#7C5A3A','#3F2F23','#7A6A5C','#3F2F23','#7A6A5C')},{logo:box(3,3,10,9),qr:box(72,33,11,11)},'/template-bg/formal-cream.svg')),

  // Modern (8)
  template('modern-mint',{en:'Modern Mint',ar:'حديث نعناعي',descEn:'Fresh mint modern layout.',descAr:'تصميم حديث منعش بالنعناع.'},geometry('modern',{background:'#F6FFFC',surface:'#FFFFFF',accent:'#059669',secondaryAccent:'#34D399',text:'#064E3B',mutedText:'#5F7F74',border:'#D1FAE5',useBrand:true},classicFields('#059669','#064E3B','#5F7F74','#064E3B','#5F7F74'),{logo:box(3,3,14,12),qr:box(74,31,9,9)})),
  template('modern-coral',{en:'Modern Coral',ar:'حديث مرجاني',descEn:'Bright modern card with coral accent.',descAr:'بطاقة حديثة بلمسة مرجانية.'},geometry('colorful',{background:'#FFF8F7',surface:'#FFFFFF',accent:'#F97367',secondaryAccent:'#FDBA74',text:'#3F2A2A',mutedText:'#8B6F6A',border:'#FADBD7',useBrand:true},sidebarFields('#EA655A','#3F2A2A','#8B6F6A'),{logo:box(3,3,14,11),qr:box(70,40,12,12)})),
  template('modern-graphite',{en:'Modern Graphite',ar:'حديث جرافيت',descEn:'Contemporary neutral modern card.',descAr:'بطاقة حديثة محايدة معاصرة.'},geometry('minimal',{background:'#FFFFFF',surface:'#FFFFFF',accent:'#111827',secondaryAccent:'#6B7280',text:'#111827',mutedText:'#6B7280',border:'#E5E7EB',useBrand:true},{...classicFields('#111827','#111827','#6B7280','#111827','#6B7280')},{logo:box(3,3,10,9),qr:box(72,33,11,11)})),
  template('modern-ocean',{en:'Modern Ocean',ar:'حديث محيطي',descEn:'Ocean blue modern gradient feel.',descAr:'تصميم حديث بألوان المحيط.'},geometry('navy',{background:'#F3F9FF',surface:'#FFFFFF',accent:'#0369A1',secondaryAccent:'#38BDF8',text:'#0C4A6E',mutedText:'#5F7F95',border:'#D7EAF7',useBrand:true},classicFields('#0369A1','#0C4A6E','#5F7F95','#FFFFFF','#E7F5FF'),{logo:box(3,3,12,10),qr:box(74,33,9,9)})),
  template('modern-violet',{en:'Modern Violet',ar:'حديث بنفسجي',descEn:'Vibrant violet modern identity.',descAr:'هوية حديثة بنفسجية نابضة.'},geometry('colorful',{background:'#FAF8FF',surface:'#FFFFFF',accent:'#7C3AED',secondaryAccent:'#C084FC',text:'#2E1065',mutedText:'#7C6F9A',border:'#E9DDFF',useBrand:true},sidebarFields('#7C3AED','#2E1065','#7C6F9A'),{logo:box(3,3,14,11),qr:box(70,40,12,12)})),
  template('modern-lime',{en:'Modern Lime',ar:'حديث ليموني',descEn:'Energetic lime accent modern card.',descAr:'بطاقة حديثة بلمسة ليمونية نشطة.'},geometry('modern',{background:'#FAFFF5',surface:'#FFFFFF',accent:'#65A30D',secondaryAccent:'#A3E635',text:'#365314',mutedText:'#6A7A58',border:'#E6F3C8',useBrand:true},classicFields('#65A30D','#365314','#6A7A58','#365314','#6A7A58'),{logo:box(3,3,14,12),qr:box(74,31,9,9)})),
  template('modern-sand',{en:'Modern Sand',ar:'حديث رملي',descEn:'Soft sand modern card.',descAr:'بطاقة حديثة بلون رملي ناعم.'},geometry('minimal',{background:'#FFFCF7',surface:'#FFFFFF',accent:'#B08968',secondaryAccent:'#DDB892',text:'#5C4033',mutedText:'#8B7668',border:'#F0E2D2',useBrand:false},{...classicFields('#B08968','#5C4033','#8B7668','#5C4033','#8B7668')},{logo:box(3,3,10,9),qr:box(72,33,11,11)})),
  template('modern-ai-bg',{en:'Modern AI Background',ar:'حديث بخلفية AI',descEn:'Modern card with locally generated geometric background.',descAr:'بطاقة حديثة مع خلفية هندسية مولدة محليًا.'},geometry('minimal',{background:'#F8FAFC',surface:'#FFFFFF',accent:'#2563EB',secondaryAccent:'#64748B',text:'#0F172A',mutedText:'#64748B',border:'#DCE5F0',useBrand:true},{...classicFields('#2563EB','#0F172A','#64748B','#0F172A','#64748B')},{logo:box(3,3,10,9),qr:box(72,33,11,11)},'/template-bg/modern-geo.svg')),

  // Dark (8)
  template('dark-midnight',{en:'Dark Midnight',ar:'داكن منتصف الليل',descEn:'Sleek dark card with blue accent.',descAr:'بطاقة داكنة أنيقة بلمسة زرقاء.'},geometry('navy',{background:'#0F172A',surface:'#111C33',accent:'#60A5FA',secondaryAccent:'#93C5FD',text:'#F8FAFC',mutedText:'#CBD5E1',border:'#334155',useBrand:false},classicFields('#93C5FD','#F8FAFC','#CBD5E1','#FFFFFF','#DCE8F8'),{logo:box(3,3,12,10),qr:box(74,33,9,9)})),
  template('dark-carbon',{en:'Dark Carbon',ar:'داكن كربوني',descEn:'Carbon dark minimal style.',descAr:'نمط داكن بسيط بأسلوب كربوني.'},geometry('minimal',{background:'#18181B',surface:'#27272A',accent:'#E4E4E7',secondaryAccent:'#A1A1AA',text:'#FAFAFA',mutedText:'#D4D4D8',border:'#3F3F46',useBrand:false},{...classicFields('#F4F4F5','#FAFAFA','#D4D4D8','#FAFAFA','#D4D4D8')},{logo:box(3,3,10,9),qr:box(72,33,11,11)})),
  template('dark-emerald-night',{en:'Dark Emerald Night',ar:'داكن زمردي ليلي',descEn:'Dark emerald premium card.',descAr:'بطاقة زمردية داكنة فاخرة.'},geometry('luxury',{background:'#06231D',surface:'#0F3A32',accent:'#C9A227',secondaryAccent:'#6EE7B7',text:'#F3F8F6',mutedText:'#C9D8D2',border:'#2D6A5C',useBrand:false},centeredFields('#F3F8F6','#C9D8D2','#6EE7B7'),{logo:box(36,3,13,10),qr:box(75,3,8,8)})),
  template('dark-purple',{en:'Dark Purple',ar:'داكن بنفسجي',descEn:'Bold dark purple modern card.',descAr:'بطاقة داكنة بنفسجية جريئة.'},geometry('colorful',{background:'#1A102B',surface:'#25143A',accent:'#C084FC',secondaryAccent:'#F0ABFC',text:'#FAF5FF',mutedText:'#E3D3F5',border:'#5B3A82',useBrand:false},sidebarFields('#E3B3FF','#FAF5FF','#E3D3F5'),{logo:box(3,3,14,11),qr:box(70,40,12,12)})),
  template('dark-crimson',{en:'Dark Crimson',ar:'داكن قرمزي',descEn:'Dark formal crimson identity.',descAr:'هوية داكنة رسمية قرمزية.'},geometry('navy',{background:'#2A1215',surface:'#3A1A1E',accent:'#FCA5A5',secondaryAccent:'#FECACA',text:'#FFF5F5',mutedText:'#F5D0D0',border:'#7F3A3A',useBrand:false},classicFields('#FECACA','#FFF5F5','#F5D0D0','#FFFFFF','#FEE2E2'),{logo:box(3,3,12,10),qr:box(74,33,9,9)})),
  template('dark-gold',{en:'Dark Gold',ar:'داكن ذهبي',descEn:'Luxury dark gold card.',descAr:'بطاقة فاخرة داكنة بذهبي.'},geometry('luxury',{background:'#1A160D',surface:'#2A2314',accent:'#D4AF37',secondaryAccent:'#F4D77B',text:'#FBF7EA',mutedText:'#E2D7B8',border:'#8A6A1F',useBrand:false},centeredFields('#FBF7EA','#E2D7B8','#F4D77B'),{logo:box(36,3,13,10),qr:box(75,3,8,8)})),
  template('dark-ocean',{en:'Dark Ocean',ar:'داكن محيطي',descEn:'Deep ocean dark modern card.',descAr:'بطاقة داكنة عصرية بلون المحيط.'},geometry('modern',{background:'#082032',surface:'#102B42',accent:'#67E8F9',secondaryAccent:'#38BDF8',text:'#F0FAFF',mutedText:'#D0E6F5',border:'#32506A',useBrand:false},classicFields('#67E8F9','#F0FAFF','#D0E6F5','#F0FAFF','#D0E6F5'),{logo:box(3,3,14,12),qr:box(74,31,9,9)})),
  template('dark-ai-bg',{en:'Dark AI Background',ar:'داكن بخلفية AI',descEn:'Dark card with locally generated decorative background.',descAr:'بطاقة داكنة مع خلفية زخرفية مولدة محليًا.'},geometry('modern',{background:'#0B1F1A',surface:'#163A31',accent:'#6EE7B7',secondaryAccent:'#34D399',text:'#ECFDF5',mutedText:'#CDE9DA',border:'#2E6A59',useBrand:false},classicFields('#6EE7B7','#ECFDF5','#CDE9DA','#ECFDF5','#CDE9DA'),{logo:box(3,3,14,12),qr:box(74,31,9,9)},'/template-bg/dark-emerald.svg')),

  // Colorful (13)
  template('colorful-sunset',{en:'Colorful Sunset',ar:'ملون غروب',descEn:'Warm sunset palette.',descAr:'ألوان غروب دافئة.'},geometry('colorful',{background:'#FFF9F5',surface:'#FFFFFF',accent:'#F97316',secondaryAccent:'#EF4444',text:'#3A2320',mutedText:'#8A6761',border:'#FED7C7',useBrand:true},sidebarFields('#EA580C','#3A2320','#8A6761'),{logo:box(3,3,14,11),qr:box(70,40,12,12)})),
  template('colorful-lagoon',{en:'Colorful Lagoon',ar:'ملون بحيرة',descEn:'Blue-green lagoon palette.',descAr:'ألوان بحيرية زرقاء وخضراء.'},geometry('colorful',{background:'#F4FDFF',surface:'#FFFFFF',accent:'#0891B2',secondaryAccent:'#22C55E',text:'#164E63',mutedText:'#5F7F89',border:'#CFF2F8',useBrand:true},sidebarFields('#0891B2','#164E63','#5F7F89'),{logo:box(3,3,14,11),qr:box(70,40,12,12)})),
  template('colorful-berry',{en:'Colorful Berry',ar:'ملون توتي',descEn:'Berry-inspired playful style.',descAr:'نمط مرح بألوان التوت.'},geometry('colorful',{background:'#FFF7FB',surface:'#FFFFFF',accent:'#DB2777',secondaryAccent:'#8B5CF6',text:'#4A1D3A',mutedText:'#8A6C80',border:'#F7D7EA',useBrand:true},sidebarFields('#DB2777','#4A1D3A','#8A6C80'),{logo:box(3,3,14,11),qr:box(70,40,12,12)})),
  template('colorful-citrus',{en:'Colorful Citrus',ar:'ملون حمضي',descEn:'Fresh citrus energetic card.',descAr:'بطاقة نابضة بألوان الحمضيات.'},geometry('modern',{background:'#FFFDF2',surface:'#FFFFFF',accent:'#84CC16',secondaryAccent:'#F59E0B',text:'#3F4A1D',mutedText:'#7A825D',border:'#EEF4C8',useBrand:true},classicFields('#65A30D','#3F4A1D','#7A825D','#3F4A1D','#7A825D'),{logo:box(3,3,14,12),qr:box(74,31,9,9)})),
  template('colorful-skyline',{en:'Colorful Skyline',ar:'ملون سماوي',descEn:'Sky-inspired colorful layout.',descAr:'تصميم ملون مستوحى من السماء.'},geometry('modern',{background:'#F5FAFF',surface:'#FFFFFF',accent:'#3B82F6',secondaryAccent:'#F472B6',text:'#1E3A5F',mutedText:'#6B7F97',border:'#DBEAFE',useBrand:true},classicFields('#3B82F6','#1E3A5F','#6B7F97','#1E3A5F','#6B7F97'),{logo:box(3,3,14,12),qr:box(74,31,9,9)})),
  template('colorful-royal-pop',{en:'Colorful Royal Pop',ar:'ملون ملكي',descEn:'Royal colors with playful pop.',descAr:'ألوان ملكية بلمسة مرحة.'},geometry('navy',{background:'#F8F7FF',surface:'#FFFFFF',accent:'#4F46E5',secondaryAccent:'#F59E0B',text:'#312E81',mutedText:'#6F6C9A',border:'#E0E1FF',useBrand:true},classicFields('#4F46E5','#312E81','#6F6C9A','#FFFFFF','#E8E8FF'),{logo:box(3,3,12,10),qr:box(74,33,9,9)})),
  template('colorful-mint-pop',{en:'Colorful Mint Pop',ar:'ملون نعناع',descEn:'Mint and peach colorful card.',descAr:'بطاقة ملونة بالنعناع والخوخي.'},geometry('colorful',{background:'#F6FFFB',surface:'#FFFFFF',accent:'#14B8A6',secondaryAccent:'#FB7185',text:'#134E4A',mutedText:'#6A8A87',border:'#D4F4EE',useBrand:true},sidebarFields('#14B8A6','#134E4A','#6A8A87'),{logo:box(3,3,14,11),qr:box(70,40,12,12)})),
  template('colorful-aurora',{en:'Colorful Aurora',ar:'ملون شفق',descEn:'Aurora-inspired cool palette.',descAr:'ألوان مستوحاة من الشفق.'},geometry('geometric',{background:'#F4FFFD',surface:'#FFFFFF',accent:'#06B6D4',secondaryAccent:'#A78BFA',text:'#164E63',mutedText:'#64808A',border:'#A5F3FC',useBrand:false},{...classicFields('#06B6D4','#164E63','#64808A','#164E63','#64808A')},{logo:box(3,3,11,10),qr:box(73,15,10,10)})),
  template('colorful-candy',{en:'Colorful Candy',ar:'ملون حلوى',descEn:'Playful candy color scheme.',descAr:'مخطط ألوان حلوى مرح.'},geometry('modern',{background:'#FFF7FB',surface:'#FFFFFF',accent:'#EC4899',secondaryAccent:'#60A5FA',text:'#4A1D3A',mutedText:'#8A6C80',border:'#FAD7E8',useBrand:true},classicFields('#EC4899','#4A1D3A','#8A6C80','#4A1D3A','#8A6C80'),{logo:box(3,3,14,12),qr:box(74,31,9,9)})),
  template('colorful-terra',{en:'Colorful Terra',ar:'ملون ترابي',descEn:'Earthy colorful warm card.',descAr:'بطاقة ملونة دافئة بطابع ترابي.'},geometry('minimal',{background:'#FFF9F3',surface:'#FFFFFF',accent:'#C2410C',secondaryAccent:'#65A30D',text:'#5B2A12',mutedText:'#8A6A5A',border:'#F2DFC9',useBrand:false},{...classicFields('#C2410C','#5B2A12','#8A6A5A','#5B2A12','#8A6A5A')},{logo:box(3,3,10,9),qr:box(72,33,11,11)})),
  template('colorful-ice',{en:'Colorful Ice',ar:'ملون جليدي',descEn:'Icy blue with bright accent.',descAr:'أزرق جليدي مع لمسة مشرقة.'},geometry('navy',{background:'#F2FAFF',surface:'#FFFFFF',accent:'#0EA5E9',secondaryAccent:'#A3E635',text:'#0C4A6E',mutedText:'#60839A',border:'#D7EEFB',useBrand:true},classicFields('#0EA5E9','#0C4A6E','#60839A','#FFFFFF','#EAF8FF'),{logo:box(3,3,12,10),qr:box(74,33,9,9)})),
  template('colorful-fiesta',{en:'Colorful Fiesta',ar:'ملون احتفالي',descEn:'Festive multicolor card.',descAr:'بطاقة احتفالية متعددة الألوان.'},geometry('colorful',{background:'#FFFCF5',surface:'#FFFFFF',accent:'#EF4444',secondaryAccent:'#3B82F6',text:'#3F2A2A',mutedText:'#7A6662',border:'#F7E2CC',useBrand:true},sidebarFields('#EF4444','#3F2A2A','#7A6662'),{logo:box(3,3,14,11),qr:box(70,40,12,12)})),
  template('colorful-ai-bg',{en:'Colorful AI Background',ar:'ملون بخلفية AI',descEn:'Colorful card with locally generated decorative background.',descAr:'بطاقة ملونة مع خلفية زخرفية مولدة محليًا.'},geometry('modern',{background:'#F5F3FF',surface:'#FFFFFF',accent:'#8B5CF6',secondaryAccent:'#06B6D4',text:'#2E1065',mutedText:'#6D648A',border:'#E4DDFA',useBrand:true},classicFields('#7C3AED','#2E1065','#6D648A','#2E1065','#6D648A'),{logo:box(3,3,14,12),qr:box(74,31,9,9)},'/template-bg/modern-colorful.svg')),
];

export function getBuiltInTemplate(id: string): CardTemplate | null {
  return builtInTemplates.find((item) => item.id === id) ?? null;
}
