import { Component, OnInit, Input, OnDestroy, SimpleChange } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { GlobalService } from '../../../core/services/global.service';
import { Tbl_Cargo_Payroll_Llm } from '../../models/tbl_cargo_payroll_llm';
import { SearchQuery } from '../../models/tbl_cargo_payroll_llm';
import { PageQuery } from '../../../shared/models/pageQuery';
import { PayrollTaxService } from '../../services/payrolltax.service';

@Component({
    selector: 'app-payrolltaxdet',
    templateUrl: './payrolltaxdet.component.html'
})
export class PayrolltaxDetComponent implements OnInit {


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
        if (this.route.snapshot.queryParams.parameter == null)
            this.mainservice.init(this.route.snapshot.queryParams);
        else
            this.mainservice.init(JSON.parse(this.route.snapshot.queryParams.parameter));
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
}
