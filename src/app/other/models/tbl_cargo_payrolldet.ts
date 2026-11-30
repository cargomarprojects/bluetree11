import { PageQuery } from '../../shared/models/pageQuery';
import { Tbl_Mast_Partym } from '../../master/models/Tbl_Mast_Partym';

export interface Tbl_Cargo_Payrolldet {
    cpd_pkid: string;
    cpd_emp_id: string;
    cpd_emp_code: string;
    cpd_emp_name: string;
    cpd_emp_acno: string;
    cpd_mbl_id: string;
    cpd_desc_id: string;
    cpd_desc_code: string;
    cpd_desc_name: string;
    cpd_acc_id: string;
    cpd_acc_code: string;
    cpd_acc_name: string;
    cpd_amt: number;
    cpd_order: number;

    cpd_emp_doc_name: string;
    cpd_payroll_date: string;
    cpd_remarks: string;
    cpd_inv_id: string;
    cpd_inv_no: string;
    created_by: string;
    cpd_mbl_refno: string;
    rec_branch_code: string;

    A1: number;
    A2: number;
    A3: number;
    A4: number;
    A5: number;
    A6: number;
    A7: number;
    A8: number;
    A9: number;
    A10: number;
    A11: number;
    A12: number;
    A13: number;
    A14: number;
    A15: number;

    D1: number;
    D2: number;
    D3: number;
    D4: number;
    D5: number;
    D6: number;
    D7: number;
    D8: number;
    D9: number;
    D10: number;
    D11: number;
    D12: number;
    D13: number;
    D14: number;
    D15: number;

    ATOT: number;
    DTOT: number;
    NET: number;
    cpd_include_payroll: string;
    cpd_include_payroll_b: boolean;

    EMPLY_CONTRIBUTION: number;
    EMPLR_CONTRIBUTION: number;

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
    cpl_net_pay: number;
}

export interface vm_Tbl_Cargo_Payrolldet {
    pkid: string;
    mode: string;
    record: Tbl_Cargo_Payrolldet;
    userinfo: any,
    filter: any;
}

export interface SearchQuery {
    searchString: string;
    mbl_refno: string;
    todate: string;
    mblid: string;
    sort_parameter: string;
    searchPayrollOnly: boolean;
}

export interface PayrolldetModel {
    selectedId: string;
    errormessage: string;
    searchQuery: SearchQuery;
    pageQuery: PageQuery;
    records: Tbl_Cargo_Payrolldet[]
}

export interface PayrollMasterModel {
    selectedId: string;
    errormessage: string;
    searchQuery: SearchQuery;
    pageQuery: PageQuery;
    records: Tbl_Mast_Partym[]
}

export interface vm_Generate_Payrolldet {
    mblid: string;
    pdate: string;
    precords: Tbl_Cargo_Payrolldet[];
    userinfo: any,
    filter: any;
    mblrefno: string;
    mbltype: string;
}
