import { Component, OnInit, Input, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { GlobalService } from '../../../core/services/global.service';
import { PayrollTaxService } from '../../services/payrolltax.service';
import { Tbl_Cargo_Payroll_Llm } from '../../models/tbl_cargo_payroll_llm';
import { SearchTable } from '../../../shared/models/searchtable';

@Component({
    selector: 'app-payrolltaxdet',
    templateUrl: './payrolltaxdet.component.html'
})
export class PayrolltaxDetComponent implements OnInit {

    private pkid: string = "";
    private menuid: string = "";
    public errorMessage: string[] = [];
    private closeCaption: string = 'Return';
    public title: string = "";
    records: Tbl_Cargo_Payroll_Llm[] = [];

    constructor(
        private router: Router,
        private route: ActivatedRoute,
        private location: Location,
        public gs: GlobalService,
        public mainService: PayrollTaxService,
    ) {

    }

    ngOnInit() {
        this.gs.checkAppVersion();
        if (this.route.snapshot.queryParams.parameter == null) {
            this.pkid = this.route.snapshot.queryParams.pkid;
            this.menuid = this.route.snapshot.queryParams.menuid;
            this.mainService.refno = this.route.snapshot.queryParams.refno;
            this.mainService.payrollDate = this.route.snapshot.queryParams.payrolldate;
        } else {
            const options = JSON.parse(this.route.snapshot.queryParams.parameter);
            this.pkid = options.pkid;
            this.menuid = options.menuid;
            this.mainService.refno = options.refno;
            this.mainService.payrollDate = options.payrolldate;
        }
        this.closeCaption = 'Return';
        this.initPage();
        this.DetList('NEW');
    }

    private initPage() {
        this.title = this.gs.getTitle(this.menuid);
        this.errorMessage = [];
    }

    ngAfterViewInit() {

    }


    DetList(_type: string) {

        this.errorMessage = [];
         if (this.gs.isBlank(this.mainService.payrollDate)) {
            this.errorMessage.push("Payroll date cannot be blank");
            return;
        }

        var SearchData = this.gs.UserInfo;
        SearchData.PAYROLLDATE = this.mainService.payrollDate;
        SearchData.SEARCHSTRING = this.mainService.searchString;
        this.mainService.DetList(SearchData)
            .subscribe(response => {
                this.records = (response.records == undefined || response.records == null) ? <Tbl_Cargo_Payroll_Llm[]>[] : <Tbl_Cargo_Payroll_Llm[]>response.records;
            }, error => {
                this.errorMessage.push(this.gs.getError(error));
            });
    }



    Close() {
        // let prm = {
        //     appid: this.gs.appid,
        //     id: this.gs.MENU_AI_MASTER,
        //     menuid: this.gs.MENU_AI_MASTER,
        //     menu_param: '',
        //     origin: 'oth-master-edit-page',
        //     rnd: this.gs.getRandomInt()
        // };
        // this.gs.AutoReloadReturn(prm);

         this.location.back();
    }


    onBlur(field: string) {
        switch (field) {
            case 'searchString': {
                this.mainService.searchString = this.mainService.searchString.toUpperCase().trim();
                break;
            }
        }
    }




    // getLink(_mode: string) {
    //     if (_mode == "LIST")
    //         return "/Silver.AirImport.Trans/AirImpMasterPage";
    //     else
    //         return "/Silver.AirImport.Trans/AirImpMasterEditPage";
    // }

    // getParam(_mode: string = "") {

    //     if (_mode == "LIST") {
    //         return {
    //             appid: this.gs.appid,
    //             id: this.gs.MENU_AI_MASTER,
    //             menuid: this.gs.MENU_AI_MASTER,
    //             menu_param: '',
    //             origin: 'airimp-master-page',
    //             rnd: this.gs.getRandomInt()
    //         };
    //     } else {
    //         return {
    //             appid: this.gs.appid,
    //             menuid: this.gs.MENU_AI_MASTER,
    //             pkid: '',
    //             type: this.mainService.param_type,
    //             origin: 'airimp-master-page',
    //             mode: 'ADD',
    //             rnd: this.gs.getRandomInt()
    //         };
    //     }
    // }

}