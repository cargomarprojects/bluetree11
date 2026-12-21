import { Component, OnInit, Input, OnDestroy, SimpleChange, Output, EventEmitter } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { GlobalService } from '../../core/services/global.service';
import { Tbl_edi_link, vm_tbl_edi_link } from '../models/tbl_edi_link';
import { SearchQuery } from '../models/tbl_edi_link';
import { PageQuery } from '../../shared/models/pageQuery';
import { LinkPageService } from '../services/linkpage.service';
import { ShipDataPageService } from '../services/shipdatapage.service';

@Component({
    selector: 'app-linkpage',
    templateUrl: './linkpage.component.html'
})
export class LinkPageComponent implements OnInit {

    @Input() mrecord: Tbl_edi_link;
    @Input() aiMode: boolean = false;   // save into edi_ai_link instead of edi_link
    private readonly NA_PARTY_ID = '3FF21926-A169-4726-B33D-4FFD01C59B46';   // N/A party: not a valid link target in the AI flow
    @Output() ModifiedRecords = new EventEmitter<any>();

    errorMessage$: Observable<string>;
    records$: Observable<Tbl_edi_link[]>;
    pageQuery$: Observable<PageQuery>;
    searchQuery$: Observable<SearchQuery>;

    constructor(
        private route: ActivatedRoute,
        private location: Location,
        public gs: GlobalService,
        public mainservice: LinkPageService,
        private shipservice: ShipDataPageService
    ) {
    }

    ngOnInit() {
        this.gs.checkAppVersion();
        this.mainservice.init(this.route.snapshot.queryParams, this.mrecord);
        this.initPage();
    }

    // incoming EDI address lines of the value being mapped (shipper / consignee / notify), one per line
    get sourceAddress(): string {
        if (!this.mrecord)
            return '';
        return [this.mrecord.link_source_add1, this.mrecord.link_source_add2, this.mrecord.link_source_add3,
        this.mrecord.link_source_add4, this.mrecord.link_source_add5]
            .filter(x => !this.gs.isBlank(x)).join(String.fromCharCode(10));
    }

    initPage() {
        
        this.records$ = this.mainservice.data$.pipe(map(res => this.aiMode
            ? (res.records || []).filter(x => (x.link_target_id || '').toString().toUpperCase() != this.NA_PARTY_ID)
            : res.records));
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

    LinkData(_rec: Tbl_edi_link) {

        if (!confirm("Assign The Current Selected Name "+_rec.link_target_name )) {
            return;
        }

        if (this.aiMode) {
            const SearchData = {
                ...this.gs.UserInfo,
                SENDER: this.mrecord.link_messagesender.toString(),
                CATEGORY: this.mrecord.link_category.toString(),
                SUBCATEGORY: this.mrecord.link_subcategory.toString(),
                SOURCE_NAME: this.mrecord.link_source_name.toString(),
                SOURCE_ADDR1: this.gs.isBlank(this.mrecord.link_source_add1) ? '' : this.mrecord.link_source_add1.toString(),
                TARGET_ID: _rec.link_target_id,
                TARGET_NAME: _rec.link_target_name
            };
            this.shipservice.LinkSaveAi(SearchData).subscribe(response => {
                this.mrecord.link_status = "YES";
                if (this.ModifiedRecords != null)
                    this.ModifiedRecords.emit({ saction: 'CLOSE' });
            }, error => {
                this.mainservice.record.errormessage = this.gs.getError(error);
                alert(this.mainservice.record.errormessage);
            });
            return;
        }

        let Rec: Tbl_edi_link = <Tbl_edi_link>{};

        Rec.link_pkid = this.gs.getGuid();
        Rec.link_messagesender = this.mrecord.link_messagesender.toString();
        Rec.link_category = this.mrecord.link_category.toString();
        Rec.link_subcategory = this.mrecord.link_subcategory.toString();
        Rec.link_source_code = this.mrecord.link_source_code.toString();
        Rec.link_source_name = this.mrecord.link_source_name.toString();
        Rec.link_target_id = _rec.link_target_id;
        Rec.link_target_name = _rec.link_target_name;

        const saveRecord = <vm_tbl_edi_link>{};
        saveRecord.record = Rec;
        saveRecord.mode = "ADD";
        saveRecord.userinfo = this.gs.UserInfo;

        this.mainservice.Save(saveRecord)
            .subscribe(response => {

                if (response.retvalue == false) {
                    this.mainservice.record.errormessage = response.error;
                    alert(this.mainservice.record.errormessage);
                }
                else {
                    this.mrecord.link_status = "YES";
                    if (this.ModifiedRecords != null)
                        this.ModifiedRecords.emit({ saction: 'CLOSE' });
                }
            }, error => {
                this.mainservice.record.errormessage = this.gs.getError(error);
                alert(this.mainservice.record.errormessage);
            });

    }

}
