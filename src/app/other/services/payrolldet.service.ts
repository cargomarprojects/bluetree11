import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { GlobalService } from '../../core/services/global.service';
import { Tbl_Cargo_Payrolldet, PayrolldetModel, vm_Generate_Payrolldet } from '../models/tbl_cargo_payrolldet';
import { SearchQuery } from '../models/tbl_cargo_payrolldet';
import { PageQuery } from '../../shared/models/pageQuery';


@Injectable({
    providedIn: 'root'
})
export class PayrollDetService {

    private mdata$ = new BehaviorSubject<PayrolldetModel>(null);
    get data$(): Observable<PayrolldetModel> {
        return this.mdata$.asObservable();
    }
    private record: PayrolldetModel;

    public id: string;
    public menuid: string;
    public mbl_type: string;
    public mbl_refno: string;
    public mbl_pkid: string;

    public title: string;
    public isAdmin: boolean;
    public canAdd: boolean;
    public canEdit: boolean;
    public canSave: boolean;
    public canDelete: boolean;

    public initlialized: boolean;
    private appid = ''
    private refid = ''

    constructor(
        private http2: HttpClient,
        private gs: GlobalService
    ) { }

    public selectRowId(id: string) {
        this.record.selectedId = id;
    }
    public getRowId() {
        return this.record.selectedId;
    }
    public ClearInit() {
        this.record = <PayrolldetModel>{
            selectedId: '',
            errormessage: '',
            records: [],
            searchQuery: <SearchQuery>{ searchString: '', mbl_refno: this.mbl_refno, todate: '', mblid: this.mbl_pkid },
            pageQuery: <PageQuery>{ action: 'NEW', page_count: 0, page_current: -1, page_rowcount: 0, page_rows: 0 }
        };
        this.mdata$.next(this.record);
    }

    public init(params: any) {

        const options = params;
        //this is invoke from list so every time when mbl reference change, initialize prms and records (refresh)
        if (this.appid != this.gs.appid || this.refid != options.mbl_pkid) {
            this.appid = this.gs.appid;
            this.refid = options.mbl_pkid;
            this.initlialized = false;
        }
        if (this.initlialized)
            return;

        this.id = options.menuid;
        this.menuid = options.menuid;
        this.mbl_pkid = options.mbl_pkid;
        this.mbl_refno = options.mbl_refno;
        this.mbl_type = options.mbl_type;

        this.record = <PayrolldetModel>{
            selectedId: '',
            errormessage: '',
            records: [],
            searchQuery: <SearchQuery>{ searchString: '', mbl_refno: this.mbl_refno, todate: '', mblid: this.mbl_pkid },
            pageQuery: <PageQuery>{ action: 'NEW', page_count: 0, page_current: -1, page_rowcount: 0, page_rows: 0 }
        };

        this.mdata$.next(this.record);

        this.isAdmin = this.gs.IsAdmin(this.menuid);
        this.title = this.gs.getTitle(this.menuid);
        this.canAdd = this.gs.canAdd(this.menuid);
        this.canEdit = this.gs.canEdit(this.menuid);
        this.canDelete = this.gs.canDelete(this.menuid);
        this.canSave = this.canAdd || this.canEdit;

        this.initlialized = true;

    }

    Search(_searchdata: any, type: string = '') {
        this.record.errormessage = '';

        if (type == 'SEARCH') {
            this.record.searchQuery = _searchdata.searchQuery;
            this.record.selectedId = '';
        }
        if (type == 'PAGE') {
            this.record.pageQuery = _searchdata.pageQuery;
        }

        var SearchData = this.gs.UserInfo;
        SearchData.outputformat = 'SCREEN';
        SearchData.action = 'NEW';
        SearchData.page_rowcount = this.gs.ROWS_TO_DISPLAY;
        SearchData.MBL_ID = this.mbl_pkid;
        SearchData.PDATE = this.record.searchQuery.todate;
        SearchData.MBL_REFNO = this.mbl_refno;
        SearchData.page_count = 0;
        SearchData.page_rows = 0;
        SearchData.page_current = -1;

        if (type == 'PAGE') {
            SearchData.action = this.record.pageQuery.action;
            SearchData.page_count = this.record.pageQuery.page_count;
            SearchData.page_rows = this.record.pageQuery.page_rows;
            SearchData.page_current = this.record.pageQuery.page_current;;
        }

        this.List(SearchData).subscribe(response => {
            this.record.pageQuery = <PageQuery>{ action: 'NEW', page_rows: response.page_rows, page_count: response.page_count, page_current: response.page_current, page_rowcount: response.page_rowcount };
            this.record.records = response.list;
            this.mdata$.next(this.record);
        }, error => {
            this.record.errormessage = this.gs.getError(error);
            this.mdata$.next(this.record);
            alert(this.record.errormessage);
        });
    }

    RefreshList(_rec: Tbl_Cargo_Payrolldet) {
        if (this.record.records == null)
            return;
        var REC = this.record.records.find(rec => rec.cpd_pkid == _rec.cpd_pkid);
        if (REC == null) {
            this.record.records.push(_rec);
        }
        else {
            REC.A1 = _rec.A1;
            REC.D8 = _rec.D8;
            REC.A9 = _rec.A9;
            REC.D1 = _rec.D1;
            REC.D2 = _rec.D2;
            REC.D3 = _rec.D3;
            REC.D4 = _rec.D4;
            REC.D5 = _rec.D5
            REC.D9 = _rec.D9;
            REC.D6 = _rec.D6;
            REC.D7 = _rec.D7;
            REC.NET = _rec.NET;
            REC.EMPLR_CONTRIBUTION = _rec.EMPLR_CONTRIBUTION;
            REC.cpd_remarks = _rec.cpd_remarks;
        }
    }

    DeleteRow(_rec: Tbl_Cargo_Payrolldet) {

        this.record.errormessage = '';
        if (!confirm("DELETE " + _rec.cpd_emp_name)) {
            return;
        }

        var SearchData = this.gs.UserInfo;
        SearchData.pkid = _rec.cpd_pkid;
        SearchData.remarks = _rec.cpd_emp_name;
        this.DeleteRecord(SearchData)
            .subscribe(response => {
                if (response.retvalue == false) {
                    this.record.errormessage = response.error;
                    alert(this.record.errormessage);
                }
                else {
                    this.record.records.splice(this.record.records.findIndex(rec => rec.cpd_pkid == _rec.cpd_pkid), 1);
                }
            }, error => {
                this.record.errormessage = this.gs.getError(error);
                alert(this.record.errormessage);
            });
    }

    Generate(_searchdata: any) {

        this.record.errormessage = '';
        this.mdata$.next(this.record);
        if (this.gs.isBlank(_searchdata.searchQuery.todate)) {
            // this.record.errormessage = 'Payroll Date cannot be blank';
            // this.mdata$.next(this.record);
            alert('Payroll Date cannot be blank');
            return;
        }

        // if (!confirm("Generate Records...")) {
        //     return;
        // }

        // var SearchData = this.gs.UserInfo;
        // SearchData.MBL_ID = this.mbl_pkid;
        // SearchData.PDATE = _searchdata.searchQuery.todate;
        // SearchData.PLIST = _searchdata.extractList;

        const saveRecord = <vm_Generate_Payrolldet>{};
        saveRecord.mblid = this.mbl_pkid;
        saveRecord.pdate = _searchdata.searchQuery.todate;
        saveRecord.precords = _searchdata.extractList;
        saveRecord.userinfo = this.gs.UserInfo;


        this.GenerateRecord(saveRecord)
            .subscribe(response => {
                if (response.retvalue == false) {
                    // this.record.errormessage = response.error;
                    alert(response.error);
                }
                else {
                    this.Search(_searchdata, 'SEARCH');
                }
            }, error => {
                this.record.errormessage = this.gs.getError(error);
                alert(this.record.errormessage);
            });
    }


    PrintIraForm(_searchdata: any) {

        this.record.errormessage = '';
        this.mdata$.next(this.record);
        if (this.gs.isBlank(_searchdata.searchQuery.todate)) {
            // this.record.errormessage = 'Payroll Date cannot be blank';
            // this.mdata$.next(this.record);
            alert('Payroll Date cannot be blank');
            return;
        }

        var SearchData = this.gs.UserInfo;
        SearchData.MBL_ID = this.mbl_pkid;
        SearchData.PDATE = _searchdata.searchQuery.todate;

        this.GenerateIraForm(SearchData)
            .subscribe(response => {
                this.Downloadfile(response.filename, response.filetype, response.filedisplayname);
                //alert('complete');
            }, error => {
                this.record.errormessage = this.gs.getError(error);
                alert(this.record.errormessage);
            });
    }

    GenerateARAP(_searchdata: any) {

        this.record.errormessage = '';
        this.mdata$.next(this.record);

        if (this.gs.isBlank(_searchdata.searchQuery.todate)) {
            alert('Payroll Date cannot be blank');
            return;
        }

        if (this.gs.isBlank(this.record.records)) {
            alert('Payroll list not found');
            return;
        }


        let totalRecords = this.record.records.length;
        let newRecords = 0;

        let _dtMismatch = false;
        const todate = this.gs.ConvertDate2DisplayFormat(_searchdata.searchQuery.todate);
        this.record.records.forEach(Rec => {
            const payrollDate = this.gs.ConvertDate2DisplayFormat(Rec.cpd_payroll_date);
            if (payrollDate != todate) {
                _dtMismatch = true;
            }
            if (this.gs.isBlank(Rec.cpd_inv_no))
                newRecords++;
        })

        if (_dtMismatch) {
            alert('Payroll list contains records with different payroll date');
            return;
        }

        let editRecords = totalRecords - newRecords;
        let _msg = "Generate Invoices?\n";
        if (newRecords > 0)
            _msg += "Adding " + newRecords.toString() + " Records\n";
        if (editRecords > 0)
            _msg += "Modifying " + editRecords.toString() + " Records\n";
        // _msg += "Do you want to continue?";

        if (!confirm(_msg)) {
            return;
        }

        // this.inv_verson
        var SearchData = this.gs.UserInfo;
        SearchData.IS_SINGLE_CURRENCY = (this.gs.IS_SINGLE_CURRENCY) ? "Y" : "N";
        SearchData.BASE_CURRENCY_CODE = this.gs.base_cur_code;
        SearchData.FOREIGN_CURRENCY_CODE = this.gs.foreign_cur_code;
        SearchData.VERSION = "9";
        SearchData.AR_INVOICE_PREFIX = this.gs.AR_INVOICE_PREFIX;
        SearchData.AR_INVOICE_STARTING_NO = this.gs.AR_INVOICE_STARTING_NO;
        SearchData.SETTINGS_AC_RECEIVABLE = this.gs.SETTINGS_AC_RECEIVABLE;
        SearchData.SETTINGS_AC_RECEIVABLE_NAME = this.gs.SETTINGS_AC_RECEIVABLE_NAME;
        SearchData.AP_INVOICE_PREFIX = this.gs.AP_INVOICE_PREFIX;
        SearchData.AP_INVOICE_STARTING_NO = this.gs.AP_INVOICE_STARTING_NO;
        SearchData.SETTINGS_AC_PAYABLE = this.gs.SETTINGS_AC_PAYABLE;
        SearchData.SETTINGS_AC_PAYABLE_NAME = this.gs.SETTINGS_AC_PAYABLE_NAME;

        const saveRecord = <vm_Generate_Payrolldet>{};
        saveRecord.mblid = this.mbl_pkid;
        saveRecord.pdate = _searchdata.searchQuery.todate;
        saveRecord.precords = this.record.records;
        saveRecord.userinfo = SearchData;
        saveRecord.mblrefno = this.mbl_refno;
        saveRecord.mbltype = this.mbl_type;
        this.GenerateARAPRecord(saveRecord)
            .subscribe(response => {
                if (response.errormessage) {
                    alert(response.errormessage);
                } else {
                    this.Search(_searchdata, 'SEARCH');
                }
                // alert("AR/AP has been Generated successfully");

            }, error => {
                this.record.errormessage = this.gs.getError(error);
                alert(this.record.errormessage);
            });
    }

    Downloadfile(filename: string, filetype: string, filedisplayname: string) {
        this.gs.DownloadFile(this.gs.GLOBAL_REPORT_FOLDER, filename, filetype, filedisplayname);
    }

    List(SearchData: any) {
        return this.http2.post<any>(this.gs.baseUrl + '/api/Other/PayrollDet/List', SearchData, this.gs.headerparam2('authorized'));
    }

    GetRecord(SearchData: any) {
        return this.http2.post<any>(this.gs.baseUrl + '/api/Other/PayrollDet/GetRecord', SearchData, this.gs.headerparam2('authorized'));
    }


    DeleteRecord(SearchData: any) {
        return this.http2.post<any>(this.gs.baseUrl + '/api/Other/PayrollDet/Delete', SearchData, this.gs.headerparam2('authorized'));
    }

    Save(SearchData: any) {
        return this.http2.post<any>(this.gs.baseUrl + '/api/Other/PayrollDet/Save', SearchData, this.gs.headerparam2('authorized'));
    }

    GenerateRecord(SearchData: any) {
        return this.http2.post<any>(this.gs.baseUrl + '/api/Other/PayrollDet/GenerateRecord', SearchData, this.gs.headerparam2('authorized'));
    }

    ImportPayroll(SearchData: any) {
        return this.http2.post<any>(this.gs.baseUrl + '/api/Other/PayrollDet/ImportPayroll', SearchData, this.gs.headerparam2('authorized'));
    }

    ExtractData(SearchData: any) {
        return this.http2.post<any>(this.gs.baseUrl + '/api/Other/PayrollDet/ExtractData', SearchData, this.gs.headerparam2('authorized'));
    }

    GenerateIraForm(SearchData: any) {
        return this.http2.post<any>(this.gs.baseUrl + '/api/Other/PayrollDet/GenerateIraForm', SearchData, this.gs.headerparam2('authorized'));
    }

    GenerateARAPRecord(SearchData: any) {
        return this.http2.post<any>(this.gs.baseUrl + '/api/USAccounts/Invoice/GenerateARAPRecord', SearchData, this.gs.headerparam2('authorized'));
    }
    
    SaveAssignTo(SearchData: any) {
        return this.http2.post<any>(this.gs.baseUrl + '/api/Other/PayrollDet/SaveAssignTo', SearchData, this.gs.headerparam2('authorized'));
    }

}
