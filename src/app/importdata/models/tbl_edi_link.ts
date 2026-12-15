import { PageQuery } from '../../shared/models/pageQuery';

export interface Tbl_edi_link {
    link_pkid: string;
    link_messagesender: string;
    link_category: string;
    link_subcategory: string;
    link_source_code: string;
    link_source_name: string;
    link_target_id: string;
    link_target_code: string;
    link_target_name: string;
    link_target_add1: string;
    link_target_add2: string;
    link_target_add3: string;
    link_target_add4: string;
    link_status: string;
    createdby: string;
    createddate: string;
    link_source_add1: string;
    link_source_add2: string;
    link_source_add3: string;
    link_source_add4: string;
    link_source_add5: string;
    link_method?: string;       // edi_ai_link only: AI / USER / EXACT
    link_confidence?: string;   // edi_ai_link only
}

export interface SearchQuery {
    searchString: string;
    messageSender: string;
    exact?: boolean;          // Settings page: exact match instead of "contains"
    category:string;
    subcategory: string;
    sourceName:string;
}

export interface LinkPageModel {
    sortcol : string ;
    sortorder : boolean;
    errormessage: string;
    searchQuery: SearchQuery;
    pageQuery: PageQuery;
    records: Tbl_edi_link[]
}

export interface SettingPageModel {
    errormessage: string;
    table?: string;             // edi_link or edi_ai_link - the table the list came from
    searchQuery: SearchQuery;
    pageQuery: PageQuery;
    records: Tbl_edi_link[]
}

export interface vm_tbl_edi_link {
    mode: string;
    record: Tbl_edi_link;
    userinfo: any;
    filter: any;
}

