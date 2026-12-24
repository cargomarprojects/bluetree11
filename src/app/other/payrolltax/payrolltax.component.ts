
import { Component, OnInit, Input, OnDestroy, SimpleChange } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { GlobalService } from '../../core/services/global.service';
import { Tbl_Cargo_Payroll_Llm } from '../models/tbl_cargo_payroll_llm';
import { SearchQuery } from '../models/tbl_cargo_payroll_llm';
import { PageQuery } from '../../shared/models/pageQuery';

import { PayrollTaxService } from '../services/payrolltax.service';


@Component({
    selector: 'app-payrolltax',
    templateUrl: './payrolltax.component.html'
})
export class PayrollTaxComponent implements OnInit {

    errorMessage$: Observable<string>;
    records$: Observable<Tbl_Cargo_Payroll_Llm[]>;
    pageQuery$: Observable<PageQuery>;
    searchQuery$: Observable<SearchQuery>;


    constructor(
        private route: ActivatedRoute,
        private location: Location,
        public gs: GlobalService,
        public mainservice: PayrollTaxService
    ) { }

    ngOnInit() {
        this.gs.checkAppVersion();
        this.mainservice.init(this.route.snapshot.queryParams);
        this.initPage();
    }

    initPage() {

        this.records$ = this.mainservice.data$.pipe(map(res => res.records));
        this.searchQuery$ = this.mainservice.data$.pipe(map(res => res.searchQuery));
        this.pageQuery$ = this.mainservice.data$.pipe(map(res => res.pageQuery));
        this.errorMessage$ = this.mainservice.data$.pipe(map(res => res.errormessage));

    }

    searchEvents(actions: any) {
        this.mainservice.Search(actions, 'SEARCH');
    }

    pageEvents(actions: any) {
        this.mainservice.Search(actions, 'PAGE');
    }

    Close() {
        this.location.back();
    }

    getRouteDet(_format: string, _rec: Tbl_Cargo_Payroll_Llm, _type: string) {
        // let sID: string = (_rec.mbl_pkid != null) ? _rec.mbl_pkid.toString() : "";
        // let REFNO: string = _rec.mbl_refno != null ? _rec.mbl_refno.toString() : "";
        // let sMode: string = _rec.mbl_mode != null ? _rec.mbl_mode.toString() : "";
        // let branch_name: string = _rec.mbl_branch != null ? _rec.mbl_branch.toString() : "";

        //     if (branch_name == this.gs.branch_name) {
        //       if (_type == 'MASTER')
        //         return this.gs.Link2Page('REFNO', sMode, REFNO, sID, '', '', _format, '', branch_name);
        //       else
        //         return null;
        //     } else
        //       return null;
    }

}