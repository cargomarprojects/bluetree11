
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { GlobalService } from '../../core/services/global.service';
import { Tbl_Cargo_Payroll_Llm, PayrollTaxModel } from '../models/tbl_cargo_payroll_llm';
import { SearchQuery } from '../models/tbl_cargo_payroll_llm';
import { PageQuery } from '../../shared/models/pageQuery';

@Injectable({
    providedIn: 'root'
})
export class PayrollTaxService {

    private mdata$ = new BehaviorSubject<PayrollTaxModel>(null);
    get data$(): Observable<PayrollTaxModel> {
        return this.mdata$.asObservable();
    }
    private record: PayrollTaxModel;
    public id: string;
    public menuid: string;
    public param_type: string;
    public title: string;
    public initlialized: boolean;
    private appid = ''

    public searchString: string = '';
    public refno: string = '';
    public payrollDate: string = '';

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
        this.record = <PayrollTaxModel>{
            selectedId: '',
            sortcol: '',
            sortorder: false,
            errormessage: '',
            records: [],
            searchQuery: <SearchQuery>{ searchString: '', fromdate: this.gs.getPreviousDate(this.gs.SEARCH_DATE_DIFF), mbl_refno: '', todate: this.gs.defaultValues.today },
            pageQuery: <PageQuery>{ action: 'NEW', page_count: 0, page_current: -1, page_rowcount: 0, page_rows: 0 }
        };
        this.mdata$.next(this.record);
    }

    public init(params: any) {
        if (this.appid != this.gs.appid) {
            this.appid = this.gs.appid;
            this.initlialized = false;
        }
        if (this.initlialized) {
            this.record.errormessage = '';
            this.mdata$.next(this.record);
            return;
        }

        this.id = params.id;
        this.menuid = params.id;
        this.param_type = params.param_type;

        this.record = <PayrollTaxModel>{
            selectedId: '',
            sortcol: '',
            sortorder: false,
            errormessage: '',
            records: [],
            searchQuery: <SearchQuery>{ searchString: '', fromdate: this.gs.getPreviousDate(this.gs.SEARCH_DATE_DIFF), mbl_refno: '', todate: this.gs.defaultValues.today },
            pageQuery: <PageQuery>{ action: 'NEW', page_count: 0, page_current: -1, page_rowcount: 0, page_rows: 0 }
        };

        this.mdata$.next(this.record);
        this.title = this.gs.getTitle(this.menuid);
        this.initlialized = true;
    }

    Search(_searchdata: any, type: string = '') {

        this.record.errormessage = '';
        if (type == 'SEARCH') {
            this.record.searchQuery = _searchdata.searchQuery;
        }
        if (type == 'PAGE') {
            this.record.pageQuery = _searchdata.pageQuery;
        }

        var SearchData = this.gs.UserInfo;
        SearchData.outputformat = 'SCREEN';
        SearchData.action = 'NEW';
        SearchData.pkid = this.id;
        SearchData.page_rowcount = this.gs.ROWS_TO_DISPLAY;
        SearchData.SDATE = this.record.searchQuery.fromdate;
        SearchData.EDATE = this.record.searchQuery.todate;
        SearchData.REF_NO = this.record.searchQuery.searchString;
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

    getDispFormatDate(_sDate: string) {

        var tempdt = _sDate.split('-');
        let yr: string = tempdt[0];
        let mn: string = tempdt[1];
        let dy: string = tempdt[2];

        if (this.gs.FRONTEND_DATEFORMAT == "MM/dd/yyyy")
            return mn + "/" + dy + "/" + yr;
        else if (this.gs.FRONTEND_DATEFORMAT == "dd/MM/yyyy")
            return dy + "/" + mn + "/" + yr;
        else
            return ''
    }

    List(SearchData: any) {
        return this.http2.post<any>(this.gs.baseUrl + '/api/Other/PayrollTax/List', SearchData, this.gs.headerparam2('authorized'));
    }

    DetList(SearchData: any) {
        return this.http2.post<any>(this.gs.baseUrl + '/api/Other/PayrollTax/DetList', SearchData, this.gs.headerparam2('authorized'));
    }

}

