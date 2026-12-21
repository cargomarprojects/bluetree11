import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { GlobalService } from '../../../core/services/global.service';
import { Tbl_edi_link } from '../../models/tbl_edi_link';
import { ShipDataPageService } from '../../services/shipdatapage.service';
import { NgbModalConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Tbl_acc_ledger } from 'src/app/usaccounts-reports/models/Tbl_acc_ledger';
import { InputBoxComponent } from '../../../shared/input/inputbox.component';

@Component({
    selector: 'app-missingdatapage',
    templateUrl: './missingdatapage.component.html'
})
export class MissingDataPageComponent implements OnInit {

    modal: any;
    @ViewChild('_searchstring') searchstring_ctrl: InputBoxComponent;
    errorMessage: string;
    mbl_pkid: string;
    mbl_refno: string;
    mbl_mode: string;
    searchSender: string;
    searchString: string;
    searchCategory: string = 'NA';
    chkall: boolean = false;
    aiMode: boolean = false;      // true = list/link against edi_ai_link (DOCAI/AI master, branch switch on)
    aiChecked: boolean = false;
    pageNo: number = 1;
    pageSize: number = 20;
    totalRows: number = 0;
    allRecords: Tbl_edi_link[] = [];   // edi_link list is fetched whole and paged on screen
    aiStandalone: boolean = false;   // AI list was opened by sender (no shipment selected)
    aiSender: string = '';

    get totalPages(): number {
        return Math.max(1, Math.ceil(this.totalRows / this.pageSize));
    }

    PageSizeChanged() {
        this.pageNo = 1;
        if (this.aiMode)
            this.ListAi();
        else
            this.ShowPage();
    }

    GoPage(n: number) {
        if (n < 1 || n > this.totalPages || n == this.pageNo)
            return;
        this.pageNo = n;
        if (this.aiMode)
            this.ListAi();
        else
            this.ShowPage();
    }

    ShowPage() {
        this.totalRows = this.allRecords.length;
        if (this.pageNo > this.totalPages)
            this.pageNo = this.totalPages;
        this.records = this.allRecords.slice((this.pageNo - 1) * this.pageSize, this.pageNo * this.pageSize);
    }

    // Which mapping table this page is listing / saving to (shown in the header). Empty until the check has finished.
    get mappingTable(): string {
        if (this.aiMode)
            return 'edi_ai_link';
        if (this.aiChecked)
            return 'edi_link';
        return '';
    }
    origin: string;

    menuid: string;
    title: string;
    isAdmin: boolean;
    canAdd: boolean;
    canEdit: boolean;
    canSave: boolean;
    mrecord: Tbl_edi_link;

    records: Tbl_edi_link[]
    is_locked: boolean = false;

    constructor(
        private modalconfig: NgbModalConfig,
        private modalservice: NgbModal,
        private route: ActivatedRoute,
        private location: Location,
        public gs: GlobalService,
        public mainservice: ShipDataPageService
    ) {
        modalconfig.backdrop = 'static'; //true/false/static
        modalconfig.keyboard = true; //true Closes the modal when escape key is pressed
    }

    ngOnInit() {
        this.gs.checkAppVersion();
        if (this.route.snapshot.queryParams.parameter == null) {
            this.menuid = this.route.snapshot.queryParams.menuid;
            this.mbl_pkid = this.route.snapshot.queryParams.mbl_pkid;
            this.origin = this.route.snapshot.queryParams.origin;
        } else {
            const options = JSON.parse(this.route.snapshot.queryParams.parameter);
            this.menuid = options.menuid;
            this.mbl_pkid = options.mbl_pkid;
            this.origin = options.origin;
        }
        // this.mbl_refno = options.mbl_refno;
        // this.mbl_mode = options.mbl_mode;
        // this.is_locked = options.is_locked;

        this.isAdmin = this.gs.IsAdmin(this.menuid);
        this.title = this.gs.getTitle(this.menuid);
        this.canAdd = this.gs.canAdd(this.menuid);
        this.canEdit = this.gs.canEdit(this.menuid);
        this.title = "Missing Data";
        this.chkall = false;


        if (!this.gs.isBlank(this.searchstring_ctrl))
            this.searchstring_ctrl.focus();

        if (this.origin === "shipdata-page")
            this.List('DEFAULT');
    }

    ngAfterViewInit() {
        if (!this.gs.isBlank(this.searchstring_ctrl))
            this.searchstring_ctrl.focus();
    }

    // Which source to list:
    //  - opened for one shipment: DOCAI/AI master with the branch AI switch on -> edi_ai_link, anything else -> edi_link;
    //  - opened without a shipment (or Validate): decided by the Sender box - DOCAI/AI with the branch switch on -> edi_ai_link
    //    (pending DOCAI/AI shipments), any other sender / blank -> original edi_link list, unchanged.
    List(action: string = '', keepPage: boolean = false) {
        if (!keepPage)
            this.pageNo = 1;
        const standalone = this.gs.isBlank(this.mbl_pkid) || action == 'VALIDATE';

        if (!standalone && this.aiChecked) {
            if (this.aiMode)
                this.ListAi();
            else
                this.ListEdiLink(action);
            return;
        }

        const sender = this.gs.isBlank(this.searchSender) ? '' : this.searchSender.trim().toUpperCase();
        if (standalone && sender != 'DOCAI' && sender != 'AI') {
            this.aiMode = false;
            this.aiChecked = true;
            this.ListEdiLink(action);
            return;
        }

        const probe = { ...this.gs.UserInfo, MASTERID: standalone ? '' : this.mbl_pkid, SENDER: standalone ? sender : '', REC_BRANCH_CODE: this.gs.branch_code };
        this.mainservice.IsAiMappingEnabled(probe).subscribe(response => {
            this.aiMode = response.retvalue == true;
            this.aiChecked = true;
            this.aiStandalone = standalone;
            this.aiSender = sender;
            if (this.aiMode)
                this.ListAi();
            else
                this.ListEdiLink(action);
        }, () => {
            this.aiMode = false;
            this.aiChecked = true;
            this.ListEdiLink(action);
        });
    }

    ListAi() {
        const SearchData = {
            ...this.gs.UserInfo,
            MASTERID: this.aiStandalone ? '' : this.mbl_pkid,
            SENDER: this.aiStandalone ? this.aiSender : '',
            REC_BRANCH_CODE: this.gs.branch_code,
            CATEGORY: this.gs.isBlank(this.searchCategory) ? '' : this.searchCategory,
            SEARCHSTRING: this.gs.isBlank(this.searchString) ? '' : this.searchString,
            PAGENO: this.pageNo.toString(),
            PAGESIZE: this.pageSize.toString()
        };
        this.mainservice.MissingListAi(SearchData).subscribe(response => {
            this.totalRows = response.rows || 0;
            this.records = (response.list || [])
                .map((x: any) => <Tbl_edi_link>{
                    link_pkid: '',
                    link_messagesender: x.sender,
                    link_category: x.category,
                    link_subcategory: x.sub_category,
                    link_source_code: '',
                    link_source_name: x.value,
                    link_source_add1: x.address,
                    link_source_add2: x.address2,
                    link_source_add3: x.address3,
                    link_source_add4: x.address4,
                    link_source_add5: x.address5,
                    link_status: 'NO'
                });
        }, error => {
            this.errorMessage = this.gs.getError(error)
            alert(this.errorMessage);
        });
    }

    ListEdiLink(action: string = '') {
        var SearchData = this.gs.UserInfo;
        if (this.gs.isBlank(this.searchSender))
            SearchData.SENDER = '';
        else
            SearchData.SENDER = this.searchSender;
        if (this.gs.isBlank(this.searchString))
            SearchData.SEARCHSTRING = '';
        else
            SearchData.SEARCHSTRING = this.searchString;

         if (this.gs.isBlank(this.searchCategory))
            SearchData.CATEGORY = '';
        else
            SearchData.CATEGORY = this.searchCategory;

        SearchData.CHKALL = this.chkall ? "Y" : "N";

        if (this.gs.isBlank(this.mbl_pkid) || action == "VALIDATE")
            SearchData.MASTERID = '';
        else
            SearchData.MASTERID = this.mbl_pkid;
        this.mainservice.MissingList(SearchData).subscribe(response => {
            this.allRecords = response.list || [];
            this.ShowPage();

        }, error => {
            this.errorMessage = this.gs.getError(error)
            alert(this.errorMessage);
        });
    }

    linkmaster(_rec: Tbl_edi_link, linkmodal: any = null) {
        // let prm = {
        //     menuid: this.gs.MENU_IMPORT_EXCEL,
        //     id: '1111',
        //     param_type: '',
        //     origin: 'airimp-master-page',
        // };
        // this.gs.Naviagete('Silver.ImportData/LinkPage', JSON.stringify(prm));

        this.mrecord = _rec;
        this.modal = this.modalservice.open(linkmodal, { centered: true });
    }


    Close() {
        this.location.back();
    }

    CloseModal() {
        this.modal.close();
    }

    ModifiedRecords(params: any) {
        if (params.saction == "CLOSE")
            this.modal.close();
    }

    addtomaster(_rec: Tbl_edi_link) {
        let sDesc: string = _rec.link_source_name;
        sDesc = sDesc.replace(',', '#');
        if (_rec.link_subcategory == "SHIPPER" || _rec.link_subcategory == "CONSIGNEE" || _rec.link_subcategory == "NOTIFY" || _rec.link_subcategory == "DEST PARTY" || _rec.link_subcategory == "AGENT")
            this.AddToAddressbook(_rec.link_subcategory, _rec.link_messagesender, sDesc);
        else if (_rec.link_subcategory == "SEA CARRIER")
            this.AddToParamDet(this.gs.MENU_SEA_CARRIER, _rec.link_subcategory, sDesc);
        else if (_rec.link_subcategory == "SEA PORT")
            this.AddToParamDet(this.gs.MENU_SEA_PORT, _rec.link_subcategory, sDesc);
        else if (_rec.link_subcategory == "FREIGHT STATUS")
            this.AddToParam(this.gs.MENU_FREIGHT_STATUS, _rec.link_subcategory, sDesc);
        else if (_rec.link_subcategory == "CARGO MOVEMENT")
            this.AddToParam(this.gs.MENU_CARGO_MOVEMENT, _rec.link_subcategory, sDesc);
        else if (_rec.link_subcategory == "COUNTRY")
            this.AddToParam(this.gs.MENU_COUNTRY_MASTER, _rec.link_subcategory, sDesc);
        else if (_rec.link_subcategory == "UNIT")
            this.AddToParam(this.gs.MENU_UNIT_MASTER, _rec.link_subcategory, sDesc);
        else if (_rec.link_subcategory == "NOMINATION")
            this.AddToParam(this.gs.MENU_NOMINATION_STATUS, _rec.link_subcategory, sDesc);
        else if (_rec.link_subcategory == "CONTAINER TYPE")
            this.AddToParam(this.gs.MENU_CONTAINER_TYPE, _rec.link_subcategory, sDesc);
        else
            alert("Please Add Manually");
    }

    AddToAddressbook(_subcategory: string, _messagesender: string, _sDesc: string) {

        let SMENU_ID = this.gs.MENU_MASTER_DATA; //'6727DF99-9385-4991-841B-1ECAA9E3B28A';
        if (this.gs.canAdd(SMENU_ID) || this.gs.canEdit(SMENU_ID) || this.gs.canView(SMENU_ID)) {
            let parameter = {
                appid: this.gs.appid,
                menuid: SMENU_ID,
                pkid: '',
                type: 'PARTYS',
                origin: 'EXTERNAL',
                mode: 'ADD',
                ms_type: _subcategory,
                ms_from: _messagesender,
                ms_name: _sDesc
            };
            this.gs.Naviagete2('Silver.Master/PartyEditPage', parameter);
        }
        else
            alert("Insufficient Rights");
    }

    AddToParamDet(_smenu_id: string, _type: string, _sDesc: string) {

        if (this.gs.canAdd(_smenu_id) || this.gs.canEdit(_smenu_id) || this.gs.canView(_smenu_id)) {
            let parameter = {
                appid: this.gs.appid,
                menuid: _smenu_id,
                pkid: '',
                type: _type,
                origin: 'EXTERNAL',
                mode: 'ADD',
                ms_name: _sDesc
            };
            this.gs.Naviagete2('Silver.Master/ParamPageDetEdit', parameter);
        }
        else
            alert("Insufficient Rights");
    }

    AddToParam(_smenu_id: string, _type: string, _sDesc: string) {

        if (this.gs.canAdd(_smenu_id) || this.gs.canEdit(_smenu_id) || this.gs.canView(_smenu_id)) {
            let parameter = {
                appid: this.gs.appid,
                menuid: _smenu_id,
                pkid: '',
                type: _type,
                origin: 'EXTERNAL',
                mode: 'ADD',
                ms_name: _sDesc
            };
            this.gs.Naviagete2('Silver.Master/ParamEdit', parameter);
        }
        else
            alert("Insufficient Rights");
    }
}
