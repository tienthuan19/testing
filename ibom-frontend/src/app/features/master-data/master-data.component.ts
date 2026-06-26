import { ViewChild, Component, OnInit, OnDestroy, signal, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MasterDataService } from '../../core/services/master-data.service';
import {
  BaseMasterData,
  CreateMasterRequest,
  MasterFileFormat,
  MasterLanguage,
  MasterProgrammingLanguage,
  MasterSeniorities,
  MasterSkill,
  MasterTool,
  UpdateMasterRequest,
} from '../../models/master-data.model';

type MasterTab =
  | 'skills'
  | 'languages'
  | 'programming-languages'
  | 'tools'
  | 'seniorities'
  | 'file-formats';


@Component({
  selector: 'app-master-data',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: 'master-data.component.html',
  styleUrls: ['master-data.component.css']
})
export class MasterDataComponent implements OnInit, OnDestroy {
  masterSkillsList = signal<MasterSkill[]>([]);
  masterLanguagesList = signal<MasterLanguage[]>([]);
  masterProgrammingLanguagesList = signal<MasterProgrammingLanguage[]>([]);
  masterToolsList = signal<MasterTool[]>([]);
  masterSenioritiesList = signal<MasterSeniorities[]>([]);
  masterFileFormatsList = signal<MasterFileFormat[]>([]);



  activeTab = signal<MasterTab>('skills');

  masterDataForm: FormGroup;
  showAddForm = signal(false);
  isLoading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  private destroy$ = new Subject<void>();

  private lastCursorPos = 0;
  private lastSearchValue = '';

  constructor(
    private masterDataService: MasterDataService,
    private fb: FormBuilder
  ) {
    this.masterDataForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],

      // seniorities
      fromExperience: [null as number | null, []],
      toExperience: [null as number | null, []],

      // file-formats
      nameFormat: ['', []],
    });
  }


  ngOnInit(): void {
    this.loadActiveTabData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  activeList(): BaseMasterData[] {
    const tab = this.activeTab();

    if (tab === 'skills') return this.masterSkillsList();
    if (tab === 'languages') return this.masterLanguagesList();
    if (tab === 'programming-languages') return this.masterProgrammingLanguagesList();
    if (tab === 'seniorities') return this.masterSenioritiesList();
    if (tab === 'file-formats') return this.masterFileFormatsList();
    return this.masterToolsList();
  }



  setTab(tab: MasterTab): void {
    if (this.activeTab() === tab) return;

    this.activeTab.set(tab);
    this.showAddForm.set(false);
    this.masterDataForm.reset();
    this.errorMessage.set('');
    this.successMessage.set('');

    // Load data once when switching tab, using the current search query.
    this.applySearch();
  }


  refreshMasterData(): void {
    this.loadActiveTabData();
  }

  private loadActiveTabData(): void {
    const tab = this.activeTab();

    if (tab === 'skills') return this.loadMasterSkills();
    if (tab === 'languages') return this.loadMasterLanguages();
    if (tab === 'programming-languages') return this.loadMasterProgrammingLanguages();
    if (tab === 'seniorities') return this.loadMasterSeniorities();
    if (tab === 'file-formats') return this.loadMasterFileFormats();
    return this.loadMasterTools();
  }

  searchQuery = signal<string>('');

  onSearchChange(value: string): void {
    this.searchQuery.set(value);
  }

  clearSearch(): void {
    this.searchQuery.set('');
    this.applySearch();
  }

  private applySearch(): void {
    const q = this.searchQuery().trim();
    const hasSearch = q.length > 0;

    const tab = this.activeTab();

    if (tab === 'skills') return hasSearch ? this.searchMasterSkills(q) : this.loadMasterSkills();
    if (tab === 'languages') return hasSearch ? this.searchMasterLanguages(q) : this.loadMasterLanguages();
    if (tab === 'programming-languages')
      return hasSearch ? this.searchMasterProgrammingLanguages(q) : this.loadMasterProgrammingLanguages();
    if (tab === 'tools') return hasSearch ? this.searchMasterTools(q) : this.loadMasterTools();
    if (tab === 'seniorities') return hasSearch ? this.searchMasterSeniorities(q) : this.loadMasterSeniorities();
    if (tab === 'file-formats') return hasSearch ? this.searchMasterFileFormats(q) : this.loadMasterFileFormats();
  }



  private loadMasterSkills(): void {

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.masterDataService
      .getMasterSkillsList()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: MasterSkill[]) => {
          this.isLoading.set(false);
          this.masterSkillsList.set(response);
          queueMicrotask(() => this.restoreSearchFocus());
        },
        error: (error: any) => {
          this.isLoading.set(false);
          console.error('Failed to load skills:', error);
          this.errorMessage.set(error?.error?.message || 'Failed to load skills');
        }
      });
  }

  private searchMasterSkills(search: string): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.masterDataService
      .searchMasterSkills(search)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: MasterSkill[]) => {
          this.isLoading.set(false);
          this.masterSkillsList.set(response);
          queueMicrotask(() => this.restoreSearchFocus());
        },
        error: (error: any) => {
          this.isLoading.set(false);
          console.error('Failed to search skills:', error);
          this.errorMessage.set(error?.error?.message || 'Failed to search skills');
        },
      });
  }


  private loadMasterLanguages(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.masterDataService
      .getMasterLanguageList()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: MasterLanguage[]) => {
          this.isLoading.set(false);
          this.masterLanguagesList.set(response);
          queueMicrotask(() => this.restoreSearchFocus());
        },
        error: (error: any) => {
          this.isLoading.set(false);
          console.error('Failed to load languages:', error);
          this.errorMessage.set(error?.error?.message || 'Failed to load languages');
        }
      });
  }

  private searchMasterLanguages(search: string): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.masterDataService
      .searchMasterLanguages(search)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: MasterLanguage[]) => {
          this.isLoading.set(false);
          this.masterLanguagesList.set(response);
          queueMicrotask(() => this.restoreSearchFocus());
        },
        error: (error: any) => {
          this.isLoading.set(false);
          console.error('Failed to search languages:', error);
          this.errorMessage.set(error?.error?.message || 'Failed to search languages');
        }
      });
  }


  private loadMasterProgrammingLanguages(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.masterDataService
      .getMasterProgrammingLanguagesList()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: MasterProgrammingLanguage[]) => {
          this.isLoading.set(false);
          this.masterProgrammingLanguagesList.set(response);
          queueMicrotask(() => this.restoreSearchFocus());
        },
        error: (error: any) => {
          this.isLoading.set(false);
          console.error('Failed to load programming languages:', error);
          this.errorMessage.set(error?.error?.message || 'Failed to load programming languages');
        }
      });
  }

  private searchMasterProgrammingLanguages(search: string): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.masterDataService
      .searchMasterProgrammingLanguages(search)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: MasterProgrammingLanguage[]) => {
          this.isLoading.set(false);
          this.masterProgrammingLanguagesList.set(response);
          queueMicrotask(() => this.restoreSearchFocus());
        },
        error: (error: any) => {
          this.isLoading.set(false);
          console.error('Failed to search programming languages:', error);
          this.errorMessage.set(error?.error?.message || 'Failed to search programming languages');
        }
      });
  }


  private loadMasterSeniorities(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.masterDataService
      .getMasterSenioritiesList()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: MasterSeniorities[]) => {
          this.isLoading.set(false);
          this.masterSenioritiesList.set(response);
          queueMicrotask(() => this.restoreSearchFocus());
        },
        error: (error: any) => {
          this.isLoading.set(false);
          console.error('Failed to load seniorities:', error);
          this.errorMessage.set(error?.error?.message || 'Failed to load seniorities');
        }
      });
  }

  private searchMasterSeniorities(search: string): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.masterDataService
      .searchMasterSeniorities(search)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: MasterSeniorities[]) => {
          this.isLoading.set(false);
          this.masterSenioritiesList.set(response);
          queueMicrotask(() => this.restoreSearchFocus());
        },
        error: (error: any) => {
          this.isLoading.set(false);
          console.error('Failed to search seniorities:', error);
          this.errorMessage.set(error?.error?.message || 'Failed to search seniorities');
        }
      });
  }


  private loadMasterFileFormats(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.masterDataService
      .getMasterFileFormatsList()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: MasterFileFormat[]) => {
          this.isLoading.set(false);
          this.masterFileFormatsList.set(response);
          queueMicrotask(() => this.restoreSearchFocus());
        },
        error: (error: any) => {
          this.isLoading.set(false);
          console.error('Failed to load file formats:', error);
          this.errorMessage.set(error?.error?.message || 'Failed to load file formats');
        }
      });
  }

  private searchMasterFileFormats(search: string): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.masterDataService
      .searchMasterFileFormats(search)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: MasterFileFormat[]) => {
          this.isLoading.set(false);
          this.masterFileFormatsList.set(response);
          queueMicrotask(() => this.restoreSearchFocus());
        },
        error: (error: any) => {
          this.isLoading.set(false);
          console.error('Failed to search file formats:', error);
          this.errorMessage.set(error?.error?.message || 'Failed to search file formats');
        }
      });
  }


  private loadMasterTools(): void {

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.masterDataService
      .getMasterToolsList()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: MasterTool[]) => {
          this.isLoading.set(false);
          this.masterToolsList.set(response);
          queueMicrotask(() => this.restoreSearchFocus());
        },
        error: (error: any) => {
          this.isLoading.set(false);
          console.error('Failed to load tools:', error);
          this.errorMessage.set(error?.error?.message || 'Failed to load tools');
        }
      });
  }

  private searchMasterTools(search: string): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.masterDataService
      .searchMasterTools(search)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: MasterTool[]) => {
          this.isLoading.set(false);
          this.masterToolsList.set(response);
          queueMicrotask(() => this.restoreSearchFocus());
        },
        error: (error: any) => {
          this.isLoading.set(false);
          console.error('Failed to search tools:', error);
          this.errorMessage.set(error?.error?.message || 'Failed to search tools');
        },
      });
  }


  toggleAddForm(): void {
    this.showAddForm.update((value) => !value);
    if (!this.showAddForm()) {
      this.masterDataForm.reset();
      this.errorMessage.set('');
      this.successMessage.set('');
    }
  }


  onAddMasterData(): void {
    if (!this.masterDataForm.valid) {

      this.errorMessage.set('Please fill in the required field(s)');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const request: any = this.masterDataForm.value;

    const create$ =
      this.activeTab() === 'skills'
        ? this.masterDataService.createMasterSkills(request)
        : this.activeTab() === 'languages'
          ? this.masterDataService.createMasterLanguages(request)
          : this.activeTab() === 'programming-languages'
            ? this.masterDataService.createMasterProgrammingLanguages(request)
            : this.activeTab() === 'tools'
              ? this.masterDataService.createMasterTools(request)
              : this.activeTab() === 'seniorities'
                ? this.masterDataService.createMasterSeniorities(request)
                : this.masterDataService.createMasterFileFormats(request);



    create$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.isLoading.set(false);
          this.successMessage.set(
                        `New ${
                        this.activeTab() === 'skills' ? 'skill' :
                        this.activeTab() === 'languages' ? 'language' :
                        this.activeTab() === 'programming-languages' ? 'programming language' :
                        this.activeTab() === 'tools' ? 'tool' :
                        this.activeTab() === 'seniorities' ? 'seniority' : 'file format'
                      } added successfully!`
                      );
          this.masterDataForm.reset();
          setTimeout(() => {
            this.showAddForm.set(false);
            this.successMessage.set('');
            this.loadActiveTabData();
          }, 1000);
        },
        error: (error: any) => {
          this.isLoading.set(false);
          console.error('Add master data error:', error);
          this.errorMessage.set(error?.error?.message || 'Failed to add master data');
        }
      });
  }

  showEditForm = signal(false);
  editId = signal<number | null>(null);

  deleteConfirmBoxOpen = signal(false);
  deleteConfirmId = signal<number | null>(null);

  toggleEditForm(): void {
    this.showEditForm.update((v) => !v);
    if (!this.showEditForm()) {
      this.editId.set(null);
      this.masterDataForm.reset();
      this.errorMessage.set('');
      this.successMessage.set('');
    }

    // if opening edit mode, close add mode
    if (this.showEditForm() === true) {
      this.showAddForm.set(false);
    }
  }

  private restoreSearchFocus(): void {
    const input = this.searchInput?.nativeElement;
      if (!input) return;

      input.focus();

      // ✅ If value didn't change → restore exact cursor
      if (input.value === this.lastSearchValue) {
        input.setSelectionRange(this.lastCursorPos, this.lastCursorPos);
      } else {
        // fallback
        const len = input.value.length;
        input.setSelectionRange(len, len);
      }
  }


  @ViewChild('searchInput')
  searchInput!: ElementRef<HTMLInputElement>;


  onSearchEnter(): void {
    this.applySearch();
  }

  onEditMasterData(data: BaseMasterData): void {
    if (!data?.id) return;

    this.errorMessage.set('');
    this.successMessage.set('');

    this.editId.set(Number(data.id));

    if (this.activeTab() === 'seniorities') {
      this.masterDataForm.patchValue({
        name: data.name,
        fromExperience: (data as any).fromExperience,
        toExperience: (data as any).toExperience,
      });
    } else if (this.activeTab() === 'file-formats') {
      this.masterDataForm.patchValue({
        name: data.name,
        nameFormat: (data as any).nameFormat,
      });
    } else {
      this.masterDataForm.patchValue({ name: data.name });
    }



    this.showEditForm.set(true);
    this.showAddForm.set(false);
  }

  onUpdateMasterData(): void {
    if (this.editId() == null) {

      this.errorMessage.set('Invalid id');
      return;
    }

    if (!this.masterDataForm.valid) {
      this.errorMessage.set('Please fill in the required field(s)');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const request: any = this.masterDataForm.value;

    const id = this.editId() as number;

    const update$ =
      this.activeTab() === 'skills'
        ? this.masterDataService.updateMasterSkills(id, request)
        : this.activeTab() === 'languages'
          ? this.masterDataService.updateMasterLanguages(id, request)
          : this.activeTab() === 'programming-languages'
            ? this.masterDataService.updateMasterProgrammingLanguages(id, request)
            : this.activeTab() === 'tools'
              ? this.masterDataService.updateMasterTools(id, request)
              : this.activeTab() === 'seniorities'
                ? this.masterDataService.updateMasterSeniorities(id, request)
                : this.masterDataService.updateMasterFileFormats(id, request);



    update$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.isLoading.set(false);
          this.showEditForm.set(false);
          this.editId.set(null);
          this.successMessage.set(`Updated successfully!`);
          this.masterDataForm.reset();

          setTimeout(() => {
            this.successMessage.set('');
            this.loadActiveTabData();
          }, 1000);
        },
        error: (error: any) => {
          this.isLoading.set(false);
          console.error('Update master data error:', error);
          this.errorMessage.set(error?.error?.message || 'Failed to update master data');
        },
      });
  }



  confirmDelete(): void {
    const id = this.deleteConfirmId();
    if (id == null) return;

    this.isLoading.set(true);
    this.errorMessage.set('');

    const delete$ =
      this.activeTab() === 'skills'
        ? this.masterDataService.deleteMasterSkill(id)
        : this.activeTab() === 'languages'
          ? this.masterDataService.deleteMasterLanguage(id)
          : this.activeTab() === 'programming-languages'
            ? this.masterDataService.deleteMasterProgrammingLanguage(id)
            : this.activeTab() === 'tools'
              ? this.masterDataService.deleteMasterTool(id)
              : this.activeTab() === 'seniorities'
                ? this.masterDataService.deleteMasterSeniorities(id)
                : this.masterDataService.deleteMasterFileFormats(id);



    delete$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.isLoading.set(false);
          this.deleteConfirmBoxOpen.set(false);
          this.deleteConfirmId.set(null);
          this.successMessage.set('Deleted successfully');
          setTimeout(() => {
            this.successMessage.set('');
            this.loadActiveTabData();
          }, 1000);
        },
        error: (error: any) => {
          this.isLoading.set(false);
          console.error('Delete error:', error);
          this.errorMessage.set(error?.error?.message || 'Failed to delete');
        },
      });
  }

  onDeleteMasterData(id: number): void {
    const parsedId = Number(id);
    if (Number.isNaN(parsedId)) {
      this.errorMessage.set('Invalid id');
      return;
    }

    this.deleteConfirmId.set(parsedId);
    this.deleteConfirmBoxOpen.set(true);
  }

}

