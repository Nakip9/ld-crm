export type T = 't' | 'n' | 'b';
// [CSV column, DB field, type]. Single source of truth for seed, import and schema.
export const COLS: [string, string, T][] = [
  ['Lead_ID','lead_id','t'],['Company_Name','name','t'],['Country','country','t'],['City','city','t'],['Industrial_Area','area','t'],
  ['Primary_Category','category','t'],['Secondary_Categories','secondary','t'],
  ['Is_Distributor_Importer','is_distributor','b'],['Is_Oil_and_Gas','is_oil_gas','b'],['Is_Oilfield_Services','is_oilfield','b'],
  ['Is_Water_Desalination','is_water','b'],['Is_EPC_Engineering','is_epc','b'],['Is_Industrial_End_User','is_end_user','b'],
  ['Is_Manufacturer_Competitor','is_competitor','b'],['Has_Website','has_website','b'],['Has_Phone','has_phone','b'],['Has_Email','has_email','b'],
  ['Possible_Duplicate','possible_dup','b'],
  ['Score_Product_Fit','s_product','n'],['Score_Sector_Fit','s_sector','n'],['Score_Distribution_Evidence','s_distribution','n'],
  ['Score_Project_Relevance','s_projects','n'],['Score_Contact_Access','s_contact','n'],['Score_Geo_Logistics','s_geo','n'],
  ['Score_Rationale','rationale','t'],['CRM_Segment','segment','t'],['Verification_Status','verification','t'],
  ['Verification_Evidence_URL','evidence_url','t'],['Phone','phone','t'],['Phone_Flag','phone_flag','t'],['Email','email','t'],
  ['Email_Type','email_type','t'],['Email_Source','email_source','t'],['Additional_Emails','extra_emails','t'],['Website','website','t'],
  ['Website_Type','website_type','t'],['Google_Maps_URL','maps_url','t'],['Latitude','lat','n'],['Longitude','lng','n'],
  ['Review_Count','review_count','n'],['Review_Rating','review_rating','n'],['Google_Maps_Place_ID','place_id','t'],
  ['Multi_Branch_Status','branch_status','t'],['Dup_Group_ID','dup_group','t'],['Duplicate_Notes','dup_notes','t'],['Source','source','t'],
];
export const SCORE_PARTS = [
  { f: 's_product', max: 25, en: 'Product fit', ru: 'Соответствие продукции' },
  { f: 's_sector', max: 20, en: 'Sector fit', ru: 'Отрасль' },
  { f: 's_distribution', max: 20, en: 'Distribution evidence', ru: 'Дистрибуция' },
  { f: 's_projects', max: 15, en: 'Project relevance', ru: 'Проекты' },
  { f: 's_contact', max: 10, en: 'Contact access', ru: 'Контакты' },
  { f: 's_geo', max: 10, en: 'Geo / logistics', ru: 'География' },
] as const;
