import { PageQuery } from '../../shared/models/pageQuery';

export interface Tbl_Cargo_Payroll_Llm {
    cpl_pkid: string;
    cpl_emp_name: string;
    cpl_date: string;
    cpl_irc: number;
    cpl_ira: number;
    cpl_fica: number;
    cpl_medicare: number;
    cpl_federal: number;
    cpl_state: number;
    cpl_city: number;
    cpl_casdi: number;
    cpl_medical: number;
    cpl_supp_insurance: number;
    cpl_files_id: string;
    cpl_slno: number;
    cpl_net_pay: number;
    cpl_state_tax: number;
    cpl_state_hold_tax: number;
    cpl_ref_no: string;
    cpl_ref_date: string;
}


export interface SearchQuery {
    fromdate: string;
    todate: string;
    mbl_refno:string;
    searchString: string;
}

export interface PayrollTaxModel {
    selectedId: string;
    sortcol: string;
    sortorder: boolean;
    errormessage: string;
    searchQuery: SearchQuery;
    pageQuery: PageQuery;
    records: Tbl_Cargo_Payroll_Llm[]
}
