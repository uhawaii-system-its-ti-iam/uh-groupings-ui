/* global _, inject */
describe("GroupingController", () => {

    beforeEach(module("UHGroupingsApp"));
    beforeEach(module("ngMockE2E"));

    let scope;
    let controller;
    let BASE_URL;
    let httpBackend;
    let gs;
    let uibModal;
    let threshold;
    let message;
    let mockUserService;
    const mockUser = {
        data: {
            uid: "testiwta",
            uhUuid: "99997010"
        }
    };

    beforeEach(() => {
        mockUserService = {
            getCurrentUser: jasmine.createSpy("getCurrentUser")
        };

        module(($provide) => {
            $provide.value("userService", mockUserService);
        })
    })

    beforeEach(inject(($rootScope, $controller, _BASE_URL_, _$httpBackend_, _$q_, groupingsService, $uibModal, Threshold, Message) => {
        scope = $rootScope.$new(true);
        mockUserService.getCurrentUser.and.returnValue(_$q_.when(mockUser));
        controller = $controller("GroupingDetailsJsController", {
            $scope: scope
        });
        httpBackend = _$httpBackend_;
        BASE_URL = _BASE_URL_;
        gs = groupingsService;
        uibModal = $uibModal;
        threshold = Threshold;
        message = Message;
        scope.$apply();
    }));

    it("should define the owner controller", () => {
        expect(controller).toBeDefined();
    });

    describe("orphan members", () => {
        it("should define orphanHelpUrl to IAM Confluence help page", () => {
            expect(scope.orphanHelpUrl).toBe(
                "https://uhawaii.atlassian.net/wiki/spaces/UHIAM/pages/2482569221/UH+Groupings+Missing+Member+Names");
        });

        it("should identify orphan members when API sets orphan flag", () => {
            expect(scope.isOrphanMember({
                name: "25528222 entity not found",
                uhUuid: "25528222",
                uid: "",
                orphan: true
            })).toBeTrue();
            expect(scope.isOrphanMember({ name: "Test User", uhUuid: "99997010", uid: "test", orphan: false }))
                .toBeFalse();
            expect(scope.isOrphanMember({
                name: "25528222 entity not found",
                uhUuid: "25528222",
                uid: "",
                orphan: false
            })).toBeFalse();
            expect(scope.isOrphanMember({ name: "", uhUuid: "25528222", uid: "" })).toBeFalse();
        });

        it("should use uhUuid in aria label for orphan members with entity-not-found name", () => {
            expect(scope.memberLabelForAria({
                name: "25528222 entity not found",
                uhUuid: "25528222",
                orphan: true
            })).toBe("25528222");
            expect(scope.memberLabelForAria({ name: "Test User", uhUuid: "99997010", orphan: false }))
                .toBe("Test User");
            expect(scope.memberLabelForAria({ name: "", uhUuid: "99997010", orphan: false }))
                .toBe("99997010");
        });

        it("should retain orphan members when paginating grouping data", () => {
            scope.groupingBasis = [];
            scope.selectedGrouping = { name: "grouping1", path: "test:path:grouping1" };
            const orphan = {
                name: "25528222 entity not found",
                uhUuid: "25528222",
                uid: "",
                orphan: true
            };
            const res = {
                paginationComplete: false,
                groupingBasis: { groupPath: "test:path:grouping1:basis", members: [orphan] },
                groupingInclude: { groupPath: "test:path:grouping1:include", members: [] },
                groupingExclude: { groupPath: "test:path:grouping1:exclude", members: [] },
                allMembers: { members: [] }
            };
            spyOn(gs, "getGrouping").and.callFake((paths, page, size, sortBy, asc, onSuccess) => {
                onSuccess(res);
            });
            return scope.fetchGrouping(1, [
                scope.selectedGrouping.path + ":basis",
                scope.selectedGrouping.path + ":include",
                scope.selectedGrouping.path + ":exclude"
            ]).then(() => {
                expect(scope.groupingBasis.length).toBe(1);
                expect(scope.groupingBasis[0].uhUuid).toBe("25528222");
                expect(scope.isOrphanMember(scope.groupingBasis[0])).toBeTrue();
            });
        });

        it("should exclude nameless non-orphan members when paginating grouping data", () => {
            scope.groupingBasis = [];
            scope.selectedGrouping = { name: "grouping1", path: "test:path:grouping1" };
            const orphan = {
                name: "25528222 entity not found",
                uhUuid: "25528222",
                uid: "",
                orphan: true
            };
            const nameless = { name: "", uhUuid: "11111111", uid: "", orphan: false };
            const res = {
                paginationComplete: false,
                groupingBasis: { groupPath: "test:path:grouping1:basis", members: [orphan, nameless] },
                groupingInclude: { groupPath: "test:path:grouping1:include", members: [] },
                groupingExclude: { groupPath: "test:path:grouping1:exclude", members: [] },
                allMembers: { members: [] }
            };
            spyOn(gs, "getGrouping").and.callFake((paths, page, size, sortBy, asc, onSuccess) => {
                onSuccess(res);
            });
            return scope.fetchGrouping(1, [
                scope.selectedGrouping.path + ":basis",
                scope.selectedGrouping.path + ":include",
                scope.selectedGrouping.path + ":exclude"
            ]).then(() => {
                expect(scope.groupingBasis.length).toBe(1);
                expect(scope.groupingBasis[0].uhUuid).toBe("25528222");
            });
        });
    });

    // Set up mock data
    beforeEach(() => {
        scope.selectedGrouping = { name: "grouping1", path: "path:path2:grouping1" };
        scope.itemsPerPage = 20;

        scope.groupingBasis = [
            {
                name: "User One",
                uid: "user1",
                uhUuid: "00000001",
                firstName: "User",
                lastName: "One"
            },
            {
                name: "User Four",
                uid: "user4",
                uhUuid: "00000004",
                firstName: "User",
                lastName: "Four"
            },
            {
                name: "User Seven",
                uid: "user7",
                uhUuid: "00000007",
                firstName: "User",
                lastName: "Seven"
            }
        ];
        scope.pagedItemsBasis = scope.groupToPages(scope.groupingBasis);

        scope.groupingInclude = [
            {
                name: "User One",
                uid: "user1",
                uhUuid: "00000001",
                firstName: "User",
                lastName: "One"
            },
            {
                name: "User Two",
                uid: "user2",
                uhUuid: "00000002",
                firstName: "User",
                lastName: "Two"
            },
            {
                name: "User Three",
                uid: "user3",
                uhUuid: "00000003",
                firstName: "User",
                lastName: "Three"
            }
        ];
        scope.pagedItemsInclude = scope.groupToPages(scope.groupingInclude);

        scope.pagedItemsExclude = scope.groupToPages(scope.groupingExclude);
        scope.groupingExclude = [
            {
                name: "User Four",
                uid: "user4",
                uhUuid: "00000004",
                firstName: "User",
                lastName: "Four"
            },
            {
                name: "User Five",
                uid: "user5",
                uhUuid: "00000005",
                firstName: "User",
                lastName: "Five"
            },
            {
                name: "User Nine",
                uid: "",
                uhUuid: "00000009",
                firstName: "User",
                lastName: "Nine"
            }
        ];

        scope.groupingMembers = _.cloneDeep(scope.groupingInclude);
        scope.groupingMembers.push({
            name: "User Seven",
            uid: "user7",
            uhUuid: "00000007",
            firstName: "User",
            lastName: "Seven"
        });
        scope.pagedItemsMembers = scope.groupToPages(scope.groupingMembers);

        scope.groupingOwners = [
            {
                name: "User Six",
                uid: "user6",
                uhUuid: "00000006",
                firstName: "User",
                lastName: "Six"
            }
        ];
        scope.pagedItemsOwners = scope.groupToPages(scope.groupingOwners);

        scope.listserv = true;
        scope.allowOptIn = true;
        scope.allowOptOut = true;

        scope.pagedItemsSubject = [];
        scope.currentPageSubject = 0;
    });

    describe("displayGrouping", () => {
        beforeEach(() => {
            scope.pagedItemsGroupings = [["zzzz"]];
        });

        it("should set selectedGrouping to 'zzzz'", () => {
            scope.selectedGrouping = 0;
            scope.displayGrouping(0, 0);
            expect(scope.selectedGrouping).toEqual("zzzz");
        });

        it("should set showgrouping to true", () => {
            scope.showGrouping = false;
            scope.displayGrouping(0, 0);
            expect(scope.showGrouping).toBeTrue();
        });

        it("should call getGroupingInformation", () => {
            spyOn(scope, "getGroupingInformation").and.callThrough();
            scope.displayGrouping(0, 0);
            expect(scope.getGroupingInformation).toHaveBeenCalled();
        });
    });

    describe("displayOwnerGroupingInNewTab", () => {
        afterEach(() => {
            sessionStorage.clear();
        });

        it("should set the items selectedOwnerGrouping", () => {
            spyOn(window, "open");
            spyOn(sessionStorage, "removeItem");
            scope.displayOwnerGroupingInNewTab("testPath", "testName");
            expect(JSON.parse(sessionStorage.getItem("selectedOwnerGrouping")))
                .toEqual({path: "testPath", name: "testName"});
        });

        it("should open a new /groupings tab", () => {
            spyOn(window, "open");
            scope.displayOwnerGroupingInNewTab("testPath", "testName");
            expect(window.open).toHaveBeenCalledWith("groupings");
        });
    });

    describe("displayOwnerGrouping", () => {
        let selectedOwnerGrouping = { path: "testPath", name: "testName" };
        it("should set selectedGrouping", () => {
            scope.displayOwnerGrouping(selectedOwnerGrouping);
            expect(scope.selectedGrouping).toBe(selectedOwnerGrouping);
        });

        it("should set currentPageOwners to 0", () => {
            scope.displayOwnerGrouping(selectedOwnerGrouping);
            expect(scope.currentPageOwners).toBe(0);
        });

        it("should call getGroupingInformation", () => {
            spyOn(scope, "getGroupingInformation").and.callThrough();
            scope.displayOwnerGrouping(selectedOwnerGrouping);
            expect(scope.getGroupingInformation).toHaveBeenCalled();
        });

        it("should set showGrouping to true", () => {
           scope.displayOwnerGrouping(selectedOwnerGrouping);
           expect(scope.showGrouping).toBeTrue();
        });
    });

    describe("reloadGrouping", () => {
        it("should call getGroupingInformation when paginating is complete", () => {
            scope.paginatingComplete = true;
            spyOn(scope, "getGroupingInformation").and.callThrough();
            scope.reloadGrouping();
            expect(scope.getGroupingInformation).toHaveBeenCalled();
        });

        it("should not call getGroupingInformation when paginating is incomplete", () => {
            scope.paginatingComplete = false;
            spyOn(scope, "getGroupingInformation").and.callThrough();
            scope.reloadGrouping();
            expect(scope.getGroupingInformation).toHaveBeenCalledTimes(0);
        });
    });

    describe("getGroupingInformation", () => {
        let pagesOfGrouping;
        beforeEach(() => {
            pagesOfGrouping = {
                groupingPath: "somePath",
                currentPage: 1,
                PAGE_SIZE: 1,
                sortBy: "name",
                isAscending: true
            };
        });

        it("should set loading to true", () => {
            scope.getGroupingInformation();
            expect(scope.loading).toBeTrue();
        });

        it("should call getGrouping when asyncThreadCount is 1", () => {
            spyOn(gs, "getGrouping").and.callThrough();
            scope.fetchGrouping();
            expect(gs.getGrouping).toHaveBeenCalled();
        });

        it("should set descriptionLoaded & paginatingProgress to true & paginatingComplete to false after calling gs.getGrouping", () => {
            spyOn(gs, "getGrouping").and.callThrough();
            scope.fetchGrouping();
            expect(gs.getGrouping).toHaveBeenCalled();
        });

        it("should call groupingOwners", () => {
            spyOn(gs, "groupingOwners").and.callThrough();
            scope.fetchOwners();
            expect(gs.groupingOwners).toHaveBeenCalled();
        })

        it("should call getGroupingDescription", () => {
            spyOn(gs, "getGroupingDescription").and.callThrough();
            scope.getGroupingInformation().then((res) => expect(gs.getGroupingDescription).toHaveBeenCalled());
        });

        it("should call getGroupingSyncDest", () => {
            spyOn(gs, "getGroupingSyncDest").and.callThrough();
            scope.getGroupingInformation().then((res) => expect(gs.getGroupingSyncDest).toHaveBeenCalled());
        });

        it("should call getGroupingOptAttributes", () => {
            spyOn(gs, "getGroupingOptAttributes").and.callThrough();
            scope.getGroupingInformation().then((res) => expect(gs.getGroupingOptAttributes).toHaveBeenCalled());
        });

        it("should call disableResetCheckboxes", () => {
             spyOn(scope, "disableResetCheckboxes").and.callThrough();
            scope.getGroupingInformation().then((res) => expect(scope.disableResetCheckboxes).toHaveBeenCalled());
        });
    });

    describe("fetchOwners",()=> {
        it("should call groupingOwners", () => {
            spyOn(gs, "groupingOwners").and.callThrough();
            scope.fetchOwners().then((res) => expect(gs.groupingOwners).toHaveBeenCalled());
        });
        it("should call getNumberOfAllOwners ", () => {
            spyOn(gs, "getNumberOfAllOwners").and.callThrough();
            scope.fetchOwners().then((res) => expect(gs.getNumberOfAllOwners).toHaveBeenCalled());
        });
        it("should call getNumberOfGroupingMembers", () => {
            spyOn(gs, "getNumberOfGroupingMembers").and.callThrough();
            scope.fetchOwners().then((res) => expect(gs.getNumberOfGroupingMembers).toHaveBeenCalled());
        });
    });

    describe("fetchDuplicateOwners", () => {
        it("should call getDuplicateOwners", () => {
            spyOn(gs, "getDuplicateOwners").and.callThrough();
            scope.fetchOwners().then((res) => expect(gs.getDuplicateOwners).toHaveBeenCalled());
        });
    });

    describe("getGroupingInformation - loading the members", () => {
        const path = "test:path:grouping1";
        let pageRequests;
        let pagesInFlight;
        let pageSize;

        beforeEach(inject((MEMBER_PAGES_IN_FLIGHT, PAGE_SIZE) => {
            pagesInFlight = MEMBER_PAGES_IN_FLIGHT;
            pageSize = PAGE_SIZE;
        }));

        const member = (n) => ({
            name: `Member ${n}`,
            uid: `member${n}`,
            uhUuid: `1000000${n}`,
            firstName: "Member",
            lastName: `${n}`,
            orphan: false
        });

        const pageOf = (basis, include, exclude) => ({
            paginationComplete: false,
            groupingBasis: { groupPath: `${path}:basis`, members: basis },
            groupingInclude: { groupPath: `${path}:include`, members: include },
            groupingExclude: { groupPath: `${path}:exclude`, members: exclude },
            // The members of the page alone, which the members of the grouping are no longer taken from.
            allMembers: { members: [] }
        });

        const pastTheEnd = {
            paginationComplete: true,
            groupingBasis: { groupPath: "", members: [] },
            groupingInclude: { groupPath: "", members: [] },
            groupingExclude: { groupPath: "", members: [] },
            allMembers: { members: [] }
        };

        // Lets the promises of a load run until it waits for the next page requests to be answered.
        const settle = () => new Promise((resolve) => setTimeout(resolve));

        const answer = async (pageNumber, res) => {
            pageRequests.find((request) => request.pageNumber === pageNumber).onSuccess(res);
            await settle();
        };

        beforeEach(() => {
            scope.selectedGrouping = { name: "grouping1", path };
            spyOn(gs, "getGroupingDescription").and.callFake((groupPath, onSuccess) => onSuccess({ description: "" }));
            spyOn(gs, "getGroupingSyncDest").and.callFake((groupPath, onSuccess) => onSuccess({ syncDestinations: [] }));
            spyOn(gs, "getGroupingOptAttributes").and.callFake((groupPath, onSuccess) =>
                onSuccess({ optInOn: false, optOutOn: false }));
            spyOn(gs, "groupingOwners").and.callFake((groupPath, onSuccess) =>
                onSuccess({ owners: { members: [] }, ownerLimit: 100 }));
            spyOn(gs, "getNumberOfDirectUserOwners").and.callFake((groupPath, onSuccess) => onSuccess(1));
            spyOn(gs, "getNumberOfAllOwners").and.callFake((groupPath, onSuccess) => onSuccess(1));
            spyOn(gs, "getDuplicateOwners").and.callFake((groupPath, onSuccess) => onSuccess({}));
            pageRequests = [];
            spyOn(gs, "getGrouping").and.callFake((groupPaths, pageNumber, pageSize, sortBy, isAscending, onSuccess,
                onError) => pageRequests.push({ pageNumber, pageSize, onSuccess, onError }));
        });

        it("should fetch the owners once, however many pages of members there are", async () => {
            // Pages 1 to 5 have members; the pages after them are past the end.
            gs.getGrouping.and.callFake((groupPaths, pageNumber, pageSize, sortBy, isAscending, onSuccess) =>
                onSuccess(pageNumber <= 5 ? pageOf([], [member(pageNumber)], []) : pastTheEnd));

            await scope.getGroupingInformation();

            expect(gs.groupingOwners).toHaveBeenCalledTimes(1);
            expect(gs.getDuplicateOwners).toHaveBeenCalledTimes(1);
            expect(scope.groupingInclude.map((m) => m.uid)).toEqual(["member1", "member2", "member3", "member4",
                "member5"]);
            expect(scope.paginatingComplete).toBeTrue();
            expect(scope.paginatingProgress).toBeFalse();
            expect(scope.loading).toBeFalse();
        });

        it("should request MEMBER_PAGES_IN_FLIGHT pages of PAGE_SIZE at once, and the next as each is answered",
            async () => {
                scope.getGroupingInformation();
                await settle();

                expect(pagesInFlight).toBe(4);
                expect(pageSize).toBe(2000);
                expect(pageRequests.map((request) => request.pageNumber)).toEqual([1, 2, 3, 4]);
                expect(pageRequests.every((request) => request.pageSize === pageSize)).toBeTrue();

                await answer(1, pageOf([member(1)], [], []));
                expect(pageRequests.map((request) => request.pageNumber)).toEqual([1, 2, 3, 4, 5]);
            });

        it("should add a page of members that is answered before the pages before it", async () => {
            const load = scope.getGroupingInformation();
            await settle();

            await answer(2, pageOf([], [member(2)], []));
            await answer(1, pageOf([], [member(1)], []));
            for (const pageNumber of [3, 4, 5, 6]) {
                await answer(pageNumber, pastTheEnd);
            }
            await load;

            expect(scope.groupingInclude.map((m) => m.uid)).toEqual(["member1", "member2"]);
        });

        it("should finish loading only once every page in flight has been answered", async () => {
            const load = scope.getGroupingInformation();
            await settle();

            await answer(3, pastTheEnd);
            expect(scope.paginatingComplete).toBeFalse();
            expect(pageRequests.length).toBe(4);

            await answer(1, pageOf([member(1)], [], []));
            await answer(4, pastTheEnd);
            expect(scope.paginatingComplete).toBeFalse();

            await answer(2, pageOf([member(2)], [], []));
            await load;
            expect(scope.paginatingComplete).toBeTrue();
            expect(scope.groupingBasis.map((m) => m.uid)).toEqual(["member1", "member2"]);
            expect(pageRequests.length).toBe(4);
        });

        it("should stop fetching pages when a page fails", async () => {
            spyOn(scope, "displayApiErrorModal");
            const load = scope.getGroupingInformation();
            await settle();

            pageRequests[0].onError({ status: 500 });
            await settle();
            for (const pageNumber of [2, 3, 4]) {
                await answer(pageNumber, pageOf([member(pageNumber)], [], []));
            }
            await load;

            expect(scope.displayApiErrorModal).toHaveBeenCalled();
            expect(pageRequests.length).toBe(4);
            expect(scope.loading).toBeFalse();
        });

        it("should stop fetching the pages of a load once another load has started", async () => {
            const firstLoad = scope.getGroupingInformation();
            await settle();
            const secondLoad = scope.getGroupingInformation();
            await settle();
            expect(pageRequests.map((request) => request.pageNumber)).toEqual([1, 2, 3, 4, 1, 2, 3, 4]);

            // The first load's pages have members, but it requests no more.
            for (const request of pageRequests.slice(0, 4)) {
                request.onSuccess(pageOf([member(request.pageNumber)], [], []));
            }
            await settle();
            await firstLoad;
            expect(pageRequests.length).toBe(8);
            expect(scope.paginatingComplete).toBeFalse();

            for (const request of pageRequests.slice(4)) {
                request.onSuccess(pastTheEnd);
            }
            await secondLoad;
            expect(scope.paginatingComplete).toBeTrue();
            // The first load's pages arrived after the second load had started, so they were not added to its lists.
            expect(scope.groupingBasis).toEqual([]);
            expect(scope.groupingMembers).toEqual([]);
        });

        it("should neither report nor act on a failed page of a load once another load has started", async () => {
            spyOn(scope, "displayApiErrorModal");
            const firstLoad = scope.getGroupingInformation();
            await settle();
            const secondLoad = scope.getGroupingInformation();
            await settle();

            pageRequests[0].onError({ status: 500 });
            await settle();
            expect(scope.displayApiErrorModal).not.toHaveBeenCalled();

            // Requests 0 to 3 are the first load's pages 1 to 4, and requests 4 to 7 the second load's.
            pageRequests[4].onSuccess(pageOf([member(1)], [], []));
            await settle();
            for (const request of pageRequests.slice(1, 4)) {
                request.onSuccess(pastTheEnd);
            }
            await firstLoad;
            for (const request of pageRequests.slice(5)) {
                request.onSuccess(pastTheEnd);
            }
            await secondLoad;

            expect(scope.paginatingComplete).toBeTrue();
            expect(scope.groupingBasis.map((m) => m.uid)).toEqual(["member1"]);
            expect(scope.displayApiErrorModal).not.toHaveBeenCalled();
        });

        it("should report only the first of the failed pages of a load", async () => {
            spyOn(scope, "displayApiErrorModal");
            const load = scope.getGroupingInformation();
            await settle();

            for (const request of pageRequests) {
                request.onError({ status: 503 });
            }
            await load;

            expect(scope.displayApiErrorModal).toHaveBeenCalledTimes(1);
            expect(scope.loading).toBeFalse();
        });

        it("should list the grouping's members from the whole lists, whichever pages their entries are on", async () => {
            // Member 1 is in Basis on page 1, but in Exclude on page 2. Member 2 is in Include on page 1, and in
            // Basis on page 2. Member 3 is only in Include.
            const load = scope.getGroupingInformation();
            await settle();
            await answer(1, pageOf([member(1)], [member(2)], []));
            await answer(2, pageOf([member(2)], [member(3)], [member(1)]));
            for (const pageNumber of [3, 4, 5, 6]) {
                await answer(pageNumber, pastTheEnd);
            }
            await load;

            expect(scope.groupingMembers.map((m) => [m.uid, m.whereListed])).toEqual([
                ["member2", "Basis & Include"],
                ["member3", "Include"]
            ]);
            expect(scope.groupingInclude.map((m) => [m.uid, m.inBasis])).toEqual([["member2", "Yes"],
                ["member3", "No"]]);
            expect(scope.groupingExclude.map((m) => [m.uid, m.inBasis])).toEqual([["member1", "Yes"]]);
        });

        it("should enable resetting a list once its members are loaded, and only a list that has members", async () => {
            const load = scope.getGroupingInformation();
            await settle();
            expect(scope.includeDisable).toBeTrue();
            expect(scope.excludeDisable).toBeTrue();

            await answer(1, pageOf([member(1)], [member(2)], []));
            expect(scope.includeDisable).toBeFalse();
            expect(scope.excludeDisable).toBeTrue();

            for (const pageNumber of [2, 3, 4, 5]) {
                await answer(pageNumber, pastTheEnd);
            }
            await load;
            expect(scope.includeDisable).toBeFalse();
            expect(scope.excludeDisable).toBeTrue();
        });

        it("should replace the members of a grouping loaded before", async () => {
            scope.groupingBasis = [member(9)];
            const load = scope.getGroupingInformation();
            await settle();

            expect(scope.groupingBasis).toEqual([]);
            await answer(1, pageOf([member(1)], [], []));
            for (const pageNumber of [2, 3, 4, 5]) {
                await answer(pageNumber, pastTheEnd);
            }
            await load;
            expect(scope.groupingBasis.map((m) => m.uid)).toEqual(["member1"]);
        });
    });

    // For reference (in index order):
    // Members: User One, User Two, User Three, User Seven, User Eight
    // Basis: User One, User Four, User Seven
    // Include: User One, User Two, User Three
    // Exclude: User Four, User Five, User Nine
    // Owners: User Six
    describe("addInBasis", () => {
        it("should add a key called 'inBasis' for all members in the group passed", () => {
            scope.addInBasis(scope.groupingInclude);
            expect(_.has(scope.groupingInclude[0], "inBasis")).toBe(true);
            expect(_.has(scope.groupingInclude[1], "inBasis")).toBe(true);
            expect(_.has(scope.groupingInclude[2], "inBasis")).toBe(true);

            scope.addInBasis(scope.groupingExclude);
            expect(_.has(scope.groupingExclude[0], "inBasis")).toBe(true);
            expect(_.has(scope.groupingExclude[1], "inBasis")).toBe(true);
        });

        it("should have a value of 'Yes' for the 'inBasis' key if the member is in the basis group", () => {
            scope.addInBasis(scope.groupingInclude);
            expect(scope.groupingInclude[0].inBasis).toEqual("Yes");

            scope.addInBasis(scope.groupingExclude);
            expect(scope.groupingExclude[0].inBasis).toEqual("Yes");
        });

        it("should have a value of 'No' for the 'inBasis' key if the member is not in the basis group", () => {
            scope.addInBasis(scope.groupingInclude);
            expect(scope.groupingInclude[1].inBasis).toEqual("No");
            expect(scope.groupingInclude[2].inBasis).toEqual("No");

            scope.addInBasis(scope.groupingExclude);
            expect(scope.groupingExclude[1].inBasis).toEqual("No");
        });
    });

    describe("addInInclude", () => {
        it("should add a key called 'inInclude' for all members in the group passed", () => {
            scope.addInInclude(scope.groupingBasis);
            expect(_.has(scope.groupingBasis[0], "inInclude")).toBe(true);
            expect(_.has(scope.groupingBasis[1], "inInclude")).toBe(true);
            expect(_.has(scope.groupingBasis[2], "inInclude")).toBe(true);
        });

        it("should have a value of 'Yes' for the 'inInclude' key if the member is in the include group", () => {
            scope.addInInclude(scope.groupingBasis);
            expect(scope.groupingBasis[0].inInclude).toEqual("Yes");
        });

        it("should have a value of 'No' for the 'inInclude' key if the member is not in the include group", () => {
            scope.addInInclude(scope.groupingBasis);
            expect(scope.groupingBasis[1].inInclude).toEqual("No");
            expect(scope.groupingBasis[2].inInclude).toEqual("No");
        });
    });

    describe("addInExclude", () => {
        it("should add a key called 'inExclude' for all members in the group passed", () => {
            scope.addInExclude(scope.groupingBasis);
            expect(_.has(scope.groupingBasis[0], "inExclude")).toBe(true);
            expect(_.has(scope.groupingBasis[1], "inExclude")).toBe(true);
            expect(_.has(scope.groupingBasis[2], "inExclude")).toBe(true);
        });

        it("should have a value of 'Yes' for the 'inExclude' key if the member is in the exclude group", () => {
            scope.addInExclude(scope.groupingBasis);
            expect(scope.groupingBasis[1].inExclude).toEqual("Yes");
        });

        it("should have a value of 'No' for the 'inExclude' key if the member is not in the exclude group", () => {
            scope.addInExclude(scope.groupingBasis);
            expect(scope.groupingBasis[0].inExclude).toEqual("No");
            expect(scope.groupingBasis[2].inExclude).toEqual("No");
        });
    });

    describe("addInGroups", () => {
        it("should call addInBasis, addInInclude, and addInExclude", () => {
            spyOn(scope, "addInBasis").and.callThrough();
            spyOn(scope, "addInInclude").and.callThrough();
            spyOn(scope, "addInExclude").and.callThrough();

            scope.addInGroups(scope.groupingInclude);
            expect(scope.addInBasis).toHaveBeenCalled();
            expect(scope.addInInclude).toHaveBeenCalled();
            expect(scope.addInExclude).toHaveBeenCalled();
        });
    });

    describe("importProgressText", () => {
        it("should say how many of the entries have been checked", () => {
            expect(scope.importProgressText({ phase: "VALIDATING", done: 3000, total: 12412, listName: "Include" }))
                .toBe("Checking 3,000 of 12,412 entries...");
        });

        it("should say how many of the members have been added to the import's list", () => {
            expect(scope.importProgressText({ phase: "ADDING", done: 4000, total: 12284, listName: "Exclude" }))
                .toBe("Adding 4,000 of 12,284 members to the Exclude list...");
        });

        it("should name the opposite list for the members removed from it", () => {
            expect(scope.importProgressText({ phase: "REMOVING", done: 1, total: 2, listName: "Include" }))
                .toBe("Removing 1 of 2 members from the Exclude list...");
            expect(scope.importProgressText({ phase: "REMOVING", done: 0, total: 1, listName: "Exclude" }))
                .toBe("Removing 0 of 1 members from the Include list...");
        });

        it("should be empty without progress, or for a phase it does not know", () => {
            expect(scope.importProgressText(null)).toBe("");
            expect(scope.importProgressText({ phase: "UNKNOWN", done: 1, total: 1, listName: "Include" })).toBe("");
        });
    });

    describe("descriptionLengthWarning", () => {
        beforeEach(() => {
            scope.modelDescription = "theModelDescription";
        });

        it("should check that the modelDescription length doesn't go over the max", () => {
            expect(scope.descriptionLengthWarning()).toBeFalse();
        });
    });

    describe("editDescription", () => {
        it("should set descriptionForm to false when true", () => {
            scope.descriptionForm = true;
            scope.editDescription();
            expect(scope.descriptionForm).toBeFalse();
        });

        it("should set descriptionForm to true when false", () => {
            scope.descriptionForm = false;
            scope.editDescription();
            expect(scope.descriptionForm).toBeTrue();
        });
    });

    describe("copySelectedGroupingPath", () => {
        let timeout;

        beforeEach(inject(($timeout) => {
            timeout = $timeout;
            scope.selectedGrouping = { path: "tmp:mhodges:mh-aux" };
            scope.pathCopied = false;
            spyOn(document, "execCommand").and.returnValue(true);
        }));

        it("should copy the selected grouping path and set pathCopied to true", () => {
            scope.copySelectedGroupingPath();
            expect(document.execCommand).toHaveBeenCalledWith("copy");
            expect(scope.pathCopied).toBeTrue();
        });

        it("should reset pathCopied to false after timeout", () => {
            scope.copySelectedGroupingPath();
            expect(scope.pathCopied).toBeTrue();
            timeout.flush(1500);
            expect(scope.pathCopied).toBeFalse();
        });

        it("should keep pathCopied true when copying again before the reset elapses", () => {
            scope.copySelectedGroupingPath();
            timeout.flush(1000);
            scope.copySelectedGroupingPath();
            timeout.flush(1000);
            expect(scope.pathCopied).toBeTrue();
            timeout.flush(500);
            expect(scope.pathCopied).toBeFalse();
        });

        it("should not copy or set pathCopied when path is missing", () => {
            scope.selectedGrouping = {};
            scope.copySelectedGroupingPath();
            expect(document.execCommand).not.toHaveBeenCalled();
            expect(scope.pathCopied).toBeFalse();
        });
    });

    describe("cancelDescriptionEdit", () => {
        it("should set the modelDescription to the groupingDescription", () => {
            scope.cancelDescriptionEdit();
            expect(scope.modelDescription).toBe("");
        });

        it("should set descriptionForm to false when true", () => {
            scope.descriptionForm = true;
            scope.cancelDescriptionEdit();
            expect(scope.descriptionForm).toBeFalse();
        });
    });

    describe("saveDescription", () => {
        it("should return the cancelDescriptionEdit function when localeCompare is 0", () => {
            expect(scope.saveDescription()).toBe(scope.cancelDescriptionEdit());
        });

        beforeEach(() => {
            scope.groupingDescription = "description";
        });


        it("should update the description with default value when new description is an empty string for a grouping", () => {
            scope.modelDescription = "";
            spyOn(gs, "updateDescription").and.callThrough();
            scope.saveDescription();
            expect(scope.groupingDescription).toBe("No description given for this Grouping.");
            expect(gs.updateDescription).toHaveBeenCalled();
        });
        
        it("should update the description for a grouping", () => {
            scope.modelDescription = "descriptionOfAModal";
            spyOn(gs, "updateDescription").and.callThrough();
            scope.saveDescription();
            expect(scope.groupingDescription).toBe("descriptionOfAModal");
            expect(gs.updateDescription).toHaveBeenCalled();
        });
    });

    describe("descriptionDisplay", () => {
        it("should set descriptionLoaded as empty string if false", () => {
            scope.descriptionLoaded = false;
            expect(scope.descriptionDisplay()).toBe("");
        });

        it("should set modelDescription as empty string and display tracker to 0 when " +
            "showGrouping is true and displayTracker is 1", () => {
            scope.showGrouping = true;
            scope.displayTracker = 1;
            scope.descriptionLoaded = true;
            scope.descriptionDisplay();
            expect(scope.modelDescription).toBe(scope.groupingDescription);
            expect(scope.displayTracker).toBe(0);
        });

        it("should return groupingDescription if groupingDescription.length > 0,", () => {
            scope.descriptionLoaded = true;
            scope.groupingDescription = "123";
            expect(scope.descriptionDisplay()).toBe(scope.groupingDescription);
        });

        it("should return noDescriptionMessage if groupingDescription.length < 0", () => {
            scope.descriptionLoaded = true;
            scope.groupingDescription.length = -1;
            expect(scope.descriptionDisplay()).toBe(scope.noDescriptionMessage);
        });
    });

    describe("getCSVToolTipMessage", () => {
        it("should return an empty string when paginatingComplete has loaded", () => {
            scope.paginatingComplete = true;
            expect(scope.getCSVToolTipMessage()).toBe("");
        });

        it("should return a not loaded message when paginatingComplete has not loaded", () => {
            scope.paginatingComplete = false;
            expect(scope.getCSVToolTipMessage()).toBe(message.Csv.GROUP_NOT_LOADED);
        });

        it("should return a grouping empty message when the entire grouping is empty", () => {
            scope.groupingMembers = [];
            scope.groupingExclude = [];
            scope.paginatingComplete = true;
            expect(scope.getCSVToolTipMessage()).toBe(message.Csv.GROUP_EMPTY);
        });
    });

    describe("displayImportModal", () => {
        it("should set listName to listName passed in", () => {
            scope.listName = "";
            scope.displayImportModal("admin");
            expect(scope.listName).toBe("admin");
        });

        it("should check that the import modal is displayed", () => {
            spyOn(uibModal, "open").and.callThrough();
            scope.displayImportModal(scope.listName);
            expect(uibModal.open).toHaveBeenCalled();
        });
    });

    describe("cancelImportModal", () => {
        beforeEach(() => {
            scope.displayImportModal(scope.listName);
        });

        it("should dismiss confirmImportInstance", () => {
            spyOn(scope.importModalInstance, "dismiss").and.callThrough();
            scope.cancelImportModal();
            expect(scope.importModalInstance.dismiss).toHaveBeenCalled();
        });
    });

    describe("displayImportErrorModal", () => {
        beforeEach(() => {
            scope.importErrorModalInstance = {
                close: () => {}
            };
        });

        it("should open importErrorModalInstance", () => {
            spyOn(uibModal, "open");
            scope.displayImportErrorModal();
            expect(uibModal.open).toHaveBeenCalled();
        });
    });

    describe("closeImportErrorModal", () => {
        beforeEach(() => {
            scope.displayImportErrorModal();
        });

        it("should close confirmImportInstance", () => {
            spyOn(scope.importErrorModalInstance, "close").and.callThrough();
            scope.closeImportErrorModal();
            expect(scope.importErrorModalInstance.close).toHaveBeenCalled();
        });
    });

    describe("readTextFile", () => {
        it("should check for the MIME type and match it with text/plain", () => {
            let fakeNames = ["iamtst01", "iamtst02", "iamtst03", "iamtst04", "iamtst05", "iamtst06", "22222222", "12345678", "bogusname", "fakename", "_1234455", "_iamtst01", "_test_123-abc"];
            const fakeFile = new File(fakeNames, "file.txt", { type: "text/plain" });
            expect(scope.verifyImportFileType).toBeDefined();

            expect(scope.verifyImportFileType(fakeFile)).toBeTrue();
            expect(scope.verifyImportFileType({ type: "text/plain" })).toBeTrue();
            expect(scope.verifyImportFileType({ type: "TEXT/PLAIN" })).toBeTrue();

            expect(scope.verifyImportFileType({ type: null })).toBeFalse();
            expect(scope.verifyImportFileType({ type: "text/csv" })).toBeTrue();
            expect(scope.verifyImportFileType(null)).toBeFalse();
        });

        it("should check for the file size to be within 5MB", () => {
            let fakeNames = ["iamtst01", "iamtst02", "iamtst03", "iamtst04", "iamtst05", "iamtst06", "22222222", "12345678", "bogusname", "fakename", "_1234455", "_iamtst01", "_test_123-abc"];
            const fakeFile = new File(fakeNames, "file.txt", { type: "text/plain" });
            expect(scope.verifyImportFileSize).toBeDefined();

            expect(scope.verifyImportFileSize(fakeFile)).toBeTrue();
            expect(scope.verifyImportFileSize({ size: 1000000 })).toBeTrue();
            expect(scope.verifyImportFileSize({ size: 5242880 })).toBeTrue();

            expect(scope.verifyImportFileSize({ size: 5242881 })).toBeFalse();
        });

        it("should check for file name size to be under 50 characters.", () => {
            let fakeNames = ["iamtst01", "iamtst02", "iamtst03", "iamtst04", "iamtst05", "iamtst06", "22222222", "12345678", "bogusname", "fakename", "_1234455", "_iamtst01", "_test_123-abc"];
            const fakeFile = new File(fakeNames, "file.txt", { type: "text/plain" });
            expect(scope.verifyImportFileSize).toBeDefined();

            expect(scope.verifyImportFileNameSize(fakeFile)).toBeTrue();
            expect(scope.verifyImportFileNameSize({ name: "ThisIsALongNameOverFiftyCharactersaaaaaaaaaaaaaaaa.txt" }));

            expect(scope.verifyImportFileNameSize({ name: "ThisIsALongNameOverFiftyCharactersaaaaaaaaaaaaaaaa.txt" })).toBeFalse();
        });

        it("should check for the file name for any illegal characters.", () => {
            let fakeNames = ["iamtst01", "iamtst02", "iamtst03", "iamtst04", "iamtst05", "iamtst06", "22222222", "12345678", "bogusname", "fakename", "_1234455", "_iamtst01", "_test_123-abc"];
            const fakeFile = new File(fakeNames, "file.txt", { type: "text/plain" });
            expect(scope.verifyImportFileName).toBeDefined();

            expect(scope.verifyImportFileName(fakeFile)).toBeTrue();
            expect(scope.verifyImportFileName({ name: "THISISATEXTFILE.txt" })).toBeTrue();
            expect(scope.verifyImportFileName({ name: "thisisatextfile.txt" })).toBeTrue();
            expect(scope.verifyImportFileName({ name: "this_is_a_text_file.txt" })).toBeTrue();
            expect(scope.verifyImportFileName({ name: "this is a text file.txt" })).toBeTrue();

            expect(scope.verifyImportFileName({ name: "badtextfile%.txt" })).toBeFalse();
        });
    });

    describe("parseAddRemoveInputStr", () => {
        let spaceSeparated = "Hello I love you";
        let commaSeparated = "Hello,I,love,you";
        let commaAndSpaceSeparated = "Hello, I love,you";
        let single = "Hello";
        let arrayCreated = ["Hello", "I", "love", "you"];
        let singleArrayCreated = ["Hello"];

        it("should take a space separated string and create an array", () => {
            expect(scope.parseAddRemoveInputStr(spaceSeparated)).toEqual(arrayCreated);
        });
        it("should take a comma separated string and create an array", () => {
            expect(scope.parseAddRemoveInputStr(commaSeparated)).toEqual(arrayCreated);
        });
        it("should take a comma and space separated string and create an array", () => {
            expect(scope.parseAddRemoveInputStr(commaAndSpaceSeparated)).toEqual(arrayCreated);
        });
        it("should take a string that has no commas or spaces and create an array", () => {
            expect(scope.parseAddRemoveInputStr(single)).toEqual(singleArrayCreated);
        });
        it("should return an empty string if value passed is not a string", () => {
            expect(scope.parseAddRemoveInputStr(true)).toEqual("");
        });
    });

    describe("initMemberDisplayName", () => {
        it("should set $scope.fullName, $scope.givenName, $scope.uhUuid and $scope.uid to the appropriate values", () => {
            let attributes = {
                name: "testName",
                firstName: "testFirstName",
                uhUuid: "testuhUuid",
                uid: "testUid"
            };

            scope.initMemberDisplayName(attributes);
            expect(scope.fullName).toBe(attributes.name);
            expect(scope.givenName).toBe(attributes.firstName);
            expect(scope.uhUuid).toBe(attributes.uhUuid);
            expect(scope.uid).toBe(attributes.uid);

            attributes = {
                name: "testName",
                firstName: "testFirstName",
                uhUuid: "testuhUuid",
                uid: "testUid"
            };

            scope.initMemberDisplayName(attributes);
            expect(scope.fullName).toBe(attributes.name);
            expect(scope.givenName).toBe(attributes.firstName);
            expect(scope.uhUuid).toBe(attributes.uhUuid);
            expect(scope.uid).toBe(attributes.uid);
        });

        it("should set $scope.inBasis, $scope.inInclude, and $scope.inExclude to the appropriate values", () => {
            let attributes = {
                name: "testName",
                firstName: "testFirstName",
                uhUuid: "testuhUuid",
                uid: "testUid",
                inBasis: "Yes",
                inInclude: "Yes",
                inExclude: "Yes"
            };

            scope.initMemberDisplayName(attributes);
            expect(scope.inBasis).toBe("Yes");
            expect(scope.inInclude).toBe("Yes");
            expect(scope.inExclude).toBe("Yes");

            attributes = {
                name: "testName",
                firstName: "testFirstName",
                uhUuid: "testuhUuid",
                uid: "testUid",
                inBasis: "No",
                inInclude: "No",
                inExclude: "No"
            };

            scope.initMemberDisplayName(attributes);
            expect(scope.inBasis).toBe("No");
            expect(scope.inInclude).toBe("No");
            expect(scope.inExclude).toBe("No");
        });

        it("should set $scope.member to fullName if fullName.length > 0", () => {
            const attributes = {
                name: "testName",
                firstName: "testFirstName",
                uhUuid: "testuhUuid",
                uid: "testUid"
            };

            scope.initMemberDisplayName(attributes);
            expect(scope.member).toBe(scope.fullName);
        });

        it("should set $scope.member to uid if fullName.Length == 0 and uid > 0", () => {
            const attributes = {
                name: "",
                firstName: "testFirstName",
                uhUuid: "testuhUuid",
                uid: "testUid"
            };

            scope.initMemberDisplayName(attributes);
            expect(scope.member).toBe(scope.uid);
        });

        it("should set $scope.member to uhUuid if fullName & uid both == 0", () => {
            const attributes = {
                name: "",
                firstName: "testFirstName",
                uhUuid: "testuhUuid",
                uid: ""
            };

            scope.initMemberDisplayName(attributes);
            expect(scope.member).toBe(scope.uhUuid);
        });
    });

    describe("existsInList", () => {
        beforeEach(() => {
            scope.groupingInclude = [
                {
                    name: "iamtst01",
                    uhUuid: "iamtst01",
                    uid: "iamtst01"
                },
                {
                    name: "iamtst02",
                    uhUuid: "iamtst02",
                    uid: "iamtst02"
                }
            ];

            scope.groupingExclude = [
                {
                    name: "iamtst03",
                    uhUuid: "iamtst03",
                    uid: "iamtst03"
                },
                {
                    name: "iamtst04",
                    uhUuid: "iamtst04",
                    uid: "iamtst04"
                }
            ];

            scope.groupingOwners = [
                {
                    name: "iamtst05",
                    uhUuid: "iamtst05",
                    uid: "iamtst05"
                },
                {
                    name: "testOwnerGrouping",
                    isOwnerGrouping: true
                }
            ];

            scope.adminsList = [{
                name: "iamtst06",
                uhUuid: "iamtst06",
                uid: "iamtst06"
            }];
        });

        it("should set $scope.membersInList to a comma-seperated string of members are in the list", () => {
            scope.existsInList("Include", ["iamtst01", "iamtst02"]);
            expect(scope.membersInList).toBe("iamtst01, iamtst02");

            scope.existsInList("Exclude", ["iamtst03", "iamtst04"]);
            expect(scope.membersInList).toBe("iamtst03, iamtst04");

            scope.existsInList("owners", ["iamtst05"]);
            expect(scope.membersInList).toBe("iamtst05");

            scope.groupingName = "testOwnerGrouping";
            scope.existsInList("owners", ["testOwnerGrouping"]);
            expect(scope.membersInList).toBe("testOwnerGrouping");
        });

        it("should set $scope.membersInList to an empty string when none of the members passed in are in the list", () => {
            scope.existsInList("Include", ["iamtst11", "iamtst12"]);
            expect(scope.membersInList).toBe("");

            scope.existsInList("Exclude", ["iamtst13", "iamtst14"]);
            expect(scope.membersInList).toBe("");

            scope.existsInList("owners", ["iamtst15"]);
            expect(scope.membersInList).toBe("");
        });

        it("should set $scope.containsInput to true when the members passed in are ALL in the list", () => {
            scope.containsInput = false;
            scope.existsInList("Include", ["iamtst01", "iamtst02"]);
            expect(scope.containsInput).toBeTrue();

            scope.containsInput = false;
            scope.existsInList("Exclude", ["iamtst03", "iamtst04"]);
            expect(scope.containsInput).toBeTrue();

            scope.containsInput = false;
            scope.existsInList("owners", ["iamtst05"]);
            expect(scope.containsInput).toBeTrue();
        });
    });

    describe("addOnClick", () => {
        it("should call addMembers with Include", () => {
            spyOn(scope, "addMembers");
            scope.addOnClick("Include");
            expect(scope.addMembers).toHaveBeenCalledWith("Include", [""]);
        });

        it("should call addMembers with Exclude", () => {
            spyOn(scope, "addMembers");
            scope.addOnClick("Exclude");
            expect(scope.addMembers).toHaveBeenCalledWith("Exclude", [""]);
        });

        it("should call addMembers with owners", () => {
            spyOn(scope, "addMembers");
            scope.addOnClick("owners");
            expect(scope.addMembers).toHaveBeenCalledWith("owners", [""]);
            expect(scope.addModalId).toBe("add-modal");
            expect(scope.addModalURL).toBe("modal/addModal");
        });

        it("should recognize a group path input and set the appropriate modals", () => {
            scope.manageMembers = "test:group:path";
            scope.addOnClick("owners");
            expect(scope.addModalId).toBe("add-owner-grouping-modal");
            expect(scope.addModalURL).toBe("modal/addOwnerGroupingModal");
            scope.manageMembers = "";
        });

        it("should set the owner-grouping fields and call addMembers for a single group path", () => {
            spyOn(scope, "addMembers");
            scope.selectedGrouping = { path: "test:other:path" };
            scope.manageMembers = "test:group:path";

            scope.addOnClick("owners");

            expect(scope.isOwnerGrouping).toBeTrue();
            expect(scope.ownerGroupPath).toBe("test:group:path");
            expect(scope.groupingName).toBe("path");
            expect(scope.addMembers).toHaveBeenCalledWith("owners", ["test:group:path"]);
        });

        it("should not add a grouping to its own owners list", () => {
            spyOn(scope, "addMembers");
            spyOn(scope, "displayDynamicModal");
            scope.selectedGrouping = { path: "test:group:path" };
            scope.manageMembers = "test:group:path";

            scope.addOnClick("owners");

            expect(scope.displayDynamicModal)
                .toHaveBeenCalledWith(message.Title.OWNER_NOT_ADDED, message.Body.ADD_CURRENT_PATH_ERROR);
            expect(scope.addMembers).not.toHaveBeenCalled();
            expect(scope.manageMembers).toBe("");
        });

        it("should not add more than one owner-grouping at a time", () => {
            spyOn(scope, "addMembers");
            spyOn(scope, "displayDynamicModal");
            scope.selectedGrouping = { path: "test:other:path" };
            scope.manageMembers = "test:group:one test:group:two";

            scope.addOnClick("owners");

            expect(scope.displayDynamicModal)
                .toHaveBeenCalledWith(message.Title.INVALID_MULTI_ADD, message.Body.INVALID_MULTI_ADD);
            expect(scope.addMembers).not.toHaveBeenCalled();
            expect(scope.manageMembers).toBe("");
        });

        it("should set errorDismissed to false", () => {
            scope.errorDismissed = true;
            scope.addOnClick("owners");
            expect(scope.errorDismissed).toBeFalse();
        });
    });

    describe("removeOnClick", () => {
        it("should call resetErrors", () => {
            spyOn(scope, "resetErrors");
            scope.removeOnClick("Include");
            expect(scope.resetErrors).toHaveBeenCalled();
        });

        it("should set errorDismissed to false", () => {
            scope.errorDismissed = true;
            scope.removeOnClick("Include");
            expect(scope.errorDismissed).toBeFalse();
        });

        it("should call removeMembers with owners", () => {
            spyOn(scope, "removeMembers");
            scope.removeOnClick("owners");
            expect(scope.removeMembers).toHaveBeenCalledWith("owners");
            expect(scope.removeModalId).toBe("remove-modal");
            expect(scope.removeModalURL).toBe("modal/removeModal");
        });

        it("should recognize a group path input and set the appropriate modals", () => {
            scope.manageMembers = "test:group:path";
            scope.removeOnClick("owners");
            expect(scope.removeModalId).toBe("remove-owner-grouping-modal");
            expect(scope.removeModalURL).toBe("modal/removeOwnerGroupingModal");
            scope.manageMembers = "";
        });

        it("should call removeMembers with Include", () => {
            spyOn(scope, "removeMembers");
            scope.removeOnClick("Include");
            expect(scope.removeMembers).toHaveBeenCalledWith("Include");
        });

        it("should call removeMembers with Exclude", () => {
            spyOn(scope, "removeMembers");
            scope.removeOnClick("Exclude");
            expect(scope.removeMembers).toHaveBeenCalledWith("Exclude");
        });
    });

    describe("addMembers", () => {
        const uhIdentifiers = ["testiwta", "testiwtb"];
        const results = { resultCode: "SUCCESS", invalid: [], results: uhIdentifiers };
        const invalid = { resultCode: "FAILURE", invalid: uhIdentifiers, results: [] };

        const member = ["testiwta"];
        const memberDept = ["testiwt2"];
        const membersDept = ["testiwta", "testiwt2"];
        const members = ["testiwta", "testiwtb"];
        const memberAttributeResultsSingle = {
            resultCode: "SUCCESS",
            invalid: [],
            results: [
                {
                    name: "Testf-iwt-a TestIAM-staff",
                    uid: "testiwta",
                    uhUuid: "99997010"
                }
            ]
        }
        const memberAttributeResultsMulti = {
            resultCode: "SUCCESS",
            invalid: [],
            results: [
                {
                    name: "Testf-iwt-a TestIAM-staff",
                    uid: "testiwta",
                    uhUuid: "99997010"
                },
                {
                    name: "Testf-iwt-b TestIAM-staff",
                    uid: "testiwtb",
                    uhUuid: "99997027"
                }
            ]
        }

        it("should use $scope.manageMembers when uhIdentifiers parameter is null", () => {
            scope.manageMembers = "iamtst01";
            spyOn(gs, "getMemberAttributeResults").and.callThrough();
            scope.addMembers("Include");
            expect(gs.getMemberAttributeResults).toHaveBeenCalledWith([scope.manageMembers],
                jasmine.any(Function), jasmine.any(Function));
        });

        it("should ignore $scope.manageMembers when a uhIdentifiers parameter is passed in", () => {
            scope.manageMembers = "iamtst01";
            spyOn(gs, "getMemberAttributeResults").and.callThrough();
            scope.addMembers("Include", ["iamtst02"]);
            expect(gs.getMemberAttributeResults).toHaveBeenCalledWith(["iamtst02"],
                jasmine.any(Function), jasmine.any(Function));
        });

        it("should set $scope.listName to the listName that we are passing in", () => {
            scope.listName = "";
            scope.addMembers("admin", []);
            expect((scope.listName)).toBe("admin");
        });

        it("should set $scope.emptyInput to true if the members to add are empty", () => {
            scope.emptyInput = false;
            scope.addMembers("Include", []);
            expect(scope.emptyInput).toBeTrue();

            scope.emptyInput = false;
            scope.addMembers("Include", []);
            expect(scope.emptyInput).toBeTrue();
        });

        it("should call $scope.displayDynamicModal() when the members we are adding are above the maxImport", () => {
            spyOn(scope, "displayDynamicModal").and.callThrough();
            const arr = [];
            for (let i = 0; i < 100002; i++) {
                arr.push("iamtst01");
            }

            scope.addMembers("Include", arr);
            expect(scope.displayDynamicModal).toHaveBeenCalled();
        });

        it("should call $scope.existsInList", () => {
            spyOn(scope, "existsInList");
            scope.addMembers("Include", member);

            expect(scope.existsInList).toHaveBeenCalled();
        });

        it("should call $scope.displayDynamicModal() when ALL the members to add already exist in the list", () => {
            for (let i = 0; i < threshold.MAX_LIST_SIZE + 1; i++) {
                scope.groupingInclude.push({
                    name: `iamtst${i}`,
                    uhUuid: `iamtst${i}`,
                    uid: `iamtst${i}`
                });
            }
            const arr = scope.groupingInclude.map((member) => member.uhUuid);

            spyOn(scope, "displayDynamicModal").and.callThrough();
            scope.addMembers("Include", arr);
            expect(scope.displayDynamicModal).toHaveBeenCalled();
        });

        it("should set $scope.errorDismissed to false when ALL the members to add already exist in the list", () => {
            scope.groupingInclude = [{
                name: "iamtst01",
                uhUuid: "iamtst01",
                uid: "iamtst01"
            }];
            scope.addMembers("Include", ["iamtst01"]);
            expect(scope.errorDismissed).toBeFalse();
        });

        it("should set $scope.isBatchImport", () => {
            scope.isAddingMembers = false;
            scope.isBatchImport = true;
            scope.addMembers("Include", uhIdentifiers);
            expect(scope.isBatchImport).toBeFalse();

            scope.isAddingMembers = false;
            scope.isBatchImport = false;
            const arr = [];
            for (let i = 0; i < 101; i++) {
                arr.push(`iamtst${i}`);
            }
            scope.addMembers("Include", arr);
            expect(scope.isBatchImport).toBeTrue();
        });

        it("should not call functions within $scope.addMembers if $scope.isAddingMembers is true", () => {
            scope.isAddingMembers = true;

            spyOn(gs, 'getMemberAttributeResultsAsync');
            spyOn(gs, 'getMemberAttributeResults');
            scope.addMembers("Include", uhIdentifiers);

            expect(gs.getMemberAttributeResultsAsync).not.toHaveBeenCalled();
            expect(gs.getMemberAttributeResults).not.toHaveBeenCalled();
        });

        it("should filter out the members to add that already exist in the list", () => {
            scope.groupingInclude = [
                {
                    name: "Testf-iwt-b TestIAM-staff",
                    uid: "testiwtb",
                    uhUuid: "99997027"
                }
            ];

            scope.addMembers("Include", uhIdentifiers);

        });

        it("should set $scope.containsInput to true and return when uhIdentifiers is empty", () => {
            scope.containsInput = false;
            scope.groupingInclude = [
                {
                    name: "Testf-iwt-a TestIAM-staff",
                    uid: "testiwta",
                    uhUuid: "99997010"
                }
            ];
            scope.addMembers("Include", member);
            expect(scope.containsInput).toBeTrue();
        });

        it("should set $scope.waitingForImportResponse to true", () => {
            scope.waitingForImportResponse = false;
            scope.addMembers("Include", ["iamtst01"]);

            expect(scope.waitingForImportResponse).toBeTrue();
        });

        it("should call displayAddModal when adding an owner-grouping", () => {
            spyOn(scope, "displayAddModal").and.callThrough();
            scope.isOwnerGrouping = true;
            scope.addMembers("owners", ["test-owner-path"]);
            expect(scope.displayAddModal).toHaveBeenCalledWith({
                membersAttributes: [],
                uhIdentifiers: ["test-owner-path"],
                listName: "owners"
            });
        });

        describe("gs.getMemberAttributeResults callbacks", () => {
            beforeEach(() => {
                expect(mockUserService.getCurrentUser).toHaveBeenCalled();
                httpBackend.whenGET("modal/addModal").passThrough();
                httpBackend.whenGET("modal/importConfirmationModal").passThrough();
                httpBackend.whenGET("modal/importErrorModal").passThrough();
                httpBackend.whenGET("modal/dynamicModal").passThrough();
            });

            describe("onSuccess", () => {
                it("should set $scope.waitingForImportResponse to false", () => {
                    scope.waitingForImportResponse = true;
                    spyOn(gs, "getMemberAttributeResultsAsync").and.callFake(gs.getMemberAttributeResults);
                    scope.addMembers("Include", uhIdentifiers);

                    httpBackend.expectPOST(BASE_URL + "members", uhIdentifiers).respond(200, invalid);
                    httpBackend.flush();

                    expect(scope.waitingForImportResponse).toBeFalse();
                });

                it("should set $scope.invalidMembers and $scope.addInputError when res has invalid uhIdentifiers", () => {
                    scope.addInputError = false;
                    scope.addMembers("Include", uhIdentifiers);

                    httpBackend.expectPOST(BASE_URL + "members", uhIdentifiers).respond(200, invalid);
                    httpBackend.flush();

                    expect(scope.invalidMembers).toEqual(uhIdentifiers);
                    expect(scope.addInputError).toBeTrue();
                    expect(scope.loading).toBeFalse();
                });

                it("should call $scope.displayImportErrorModal and set $scope.addInputError to false when res has invalid uhIdentifiers", () => {
                    spyOn(gs, "getMemberAttributeResultsAsync").and.callFake(gs.getMemberAttributeResults);
                    spyOn(scope, "displayImportErrorModal").and.callThrough();
                    let arr = [];
                    for (let i = 0; i < 102; i++) {
                        arr.push("iamtst01");
                    }
                    scope.addMembers("Include", arr);

                    httpBackend.expectPOST(BASE_URL + "members", arr).respond(200, invalid);
                    httpBackend.flush();

                    expect(scope.displayImportErrorModal).toHaveBeenCalled();expect(scope.addInputError).toBeFalse();
                });

                it("should call $scope.displayImportConfirmationModal when adding more than multi-add threshold", () => {
                    spyOn(gs, "getMemberAttributeResultsAsync").and.callFake(gs.getMemberAttributeResults);
                    spyOn(scope, "displayImportConfirmationModal").and.callThrough();
                    let arr = [];
                    for (let i = 0; i < 102; i++) {
                        arr.push("iamtst01");
                    }
                    scope.addMembers("Include", arr);

                    httpBackend.expectPOST(BASE_URL + "members", arr).respond(200, results);
                    httpBackend.flush();

                    expect(scope.displayImportConfirmationModal).toHaveBeenCalled();
                });

                it("should call $scope.displayAddModal", () => {
                   spyOn(gs, "getMemberAttributeResultsAsync").and.callFake(gs.getMemberAttributeResults);
                    spyOn(scope, "displayAddModal").and.callThrough();
                    scope.addMembers("Include", member);

                    httpBackend.expectPOST(BASE_URL + "members", member).respond(200, results);
                    httpBackend.flush();

                    expect(scope.displayAddModal).toHaveBeenCalledWith({
                        membersAttributes: results,
                        uhIdentifiers: member,
                        listName: "Include"
                    });
                });

                it("should call $scope.displayDynamicModal() when trying to add a single dept account to Owners", () => {
                    spyOn(scope, 'displayDynamicModal');
                    scope.addMembers("owners", memberDept);

                    const deptResults = {
                        resultCode: "SUCCESS",
                        invalid: [],
                        results: [
                            {
                                name: "Testf-iwt-2 TestIAM-dept",
                                uid: "testiwt2",
                                uhUuid: "testiwt2"
                            }
                        ]
                    };
                    httpBackend.expectPOST(BASE_URL + "members", ["testiwt2"]).respond(200, deptResults);
                    httpBackend.flush();

                    expect(scope.displayDynamicModal).toHaveBeenCalledWith(
                        message.Title.OWNER_NOT_ADDED,
                        message.Body.OWNER_NOT_ADDED
                    );
                });

                it("should call $scope.displayDynamicModal() when trying to add a dept account along with other members to Owners", () => {
                    spyOn(scope, 'displayDynamicModal');
                    scope.addMembers("owners", membersDept);

                    const deptResults = {
                        resultCode: "SUCCESS",
                        invalid: [],
                        results: [
                            {
                                name: "Testf-iwt-a TestIAM-staff",
                                uid: "testiwta",
                                uhUuid: "99997010"
                            },
                            {
                                name: "Testf-iwt-2 TestIAM-dept",
                                uid: "testiwt2",
                                uhUuid: "testiwt2"
                            }
                        ]
                    };
                    httpBackend.expectPOST(BASE_URL + "members", membersDept).respond(200, deptResults);
                    httpBackend.flush();

                    expect(scope.displayDynamicModal).toHaveBeenCalledWith(
                        message.Title.OWNER_NOT_ADDED,
                        message.Body.OWNER_NOT_ADDED
                    );
                });

                it("should allow adding a service account with assigned uhUuid to Owners", () => {
                    spyOn(scope, "displayAddModal");
                    spyOn(scope, "displayDynamicModal");
                    const serviceAccount = ["_testiwt"];
                    scope.addMembers("owners", serviceAccount);

                    const serviceResults = {
                        resultCode: "SUCCESS",
                        invalid: [],
                        results: [
                            {
                                name: "Groupings Service Account",
                                uid: "_testiwt",
                                uhUuid: "12345678"
                            }
                        ]
                    };
                    httpBackend.expectPOST(BASE_URL + "members", serviceAccount).respond(200, serviceResults);
                    httpBackend.flush();

                    expect(scope.displayDynamicModal).not.toHaveBeenCalled();
                    expect(scope.displayAddModal).toHaveBeenCalledWith({
                        membersAttributes: serviceResults,
                        uhIdentifiers: serviceAccount,
                        listName: "owners"
                    });
                });

                it("should block adding a service account without uhUuid to Owners", () => {
                    spyOn(scope, "displayDynamicModal");
                    const serviceAccountNoUhUuid = ["_testiwt"];
                    scope.addMembers("owners", serviceAccountNoUhUuid);

                    const serviceResults = {
                        resultCode: "SUCCESS",
                        invalid: [],
                        results: [
                            {
                                name: "Service Account Without UHUUID",
                                uid: "_testiwt",
                                uhUuid: ""
                            }
                        ]
                    };
                    httpBackend.expectPOST(BASE_URL + "members", serviceAccountNoUhUuid).respond(200, serviceResults);
                    httpBackend.flush();

                    expect(scope.displayDynamicModal).toHaveBeenCalledWith(
                        message.Title.OWNER_NOT_ADDED,
                        message.Body.SERVICE_ACCOUNT_UHUUID_REQUIRED
                    );
                });
            });

            describe("onError", () => {
                it("should set $scope.loading, $scope.resStatus and call $scope.displayApiErrorModal", () => {
                    const resStatus = 404;
                    spyOn(scope, "displayApiErrorModal").and.callThrough();
                    scope.addMembers("Include", uhIdentifiers);

                    httpBackend.expectPOST(BASE_URL + "members", uhIdentifiers).respond(resStatus);
                    httpBackend.expectGET("modal/apiError").respond(200);
                    httpBackend.flush();

                    expect(scope.loading).toBeFalse();
                    expect(scope.resStatus).toBe(resStatus);
                    expect(scope.displayApiErrorModal).toHaveBeenCalled();
                });
            });
        });
    });

    describe("displayAddModal", () => {
        const ownerGroupingPath = ["test:grouping:path"];
        const member = ["testiwta"];
        const members = ["testiwta", "testiwtb"];
        const memberDept = ["testiwt2"];
        const membersDept = ["testiwta", "testiwt2"]
        const memberAttributeResultsSingle = {
            resultCode: "SUCCESS",
            invalid: [],
            results: [
                {
                    name: "Testf-iwt-a TestIAM-staff",
                    uid: "testiwta",
                    uhUuid: "99997010"
                }
            ]
        }
        const memberDeptAttributeResultsSingle = {
            resultCode: "SUCCESS",
            invalid: [],
            results: [
                {
                    name: "Testf-iwt-2 TestIAM-dept",
                    uid: "testiwt2",
                    uhUuid: "testiwt2"
                }
            ]
        }
        const memberAttributeResultsMulti = {
            resultCode: "SUCCESS",
            invalid: [],
            results: [
                {
                    name: "Testf-iwt-a TestIAM-staff",
                    uid: "testiwta",
                    uhUuid: "99997010"
                },
                {
                    name: "Testf-iwt-b TestIAM-staff",
                    uid: "testiwtb",
                    uhUuid: "99997027"
                }
            ]
        }
        const memberDeptAttributeResultsMulti = {
            resultCode: "SUCCESS",
            invalid: [],
            results: [
                {
                    name: "Testf-iwt-a TestIAM-staff",
                    uid: "testiwta",
                    uhUuid: "99997010"
                },
                {
                    name: "Testf-iwt-2 TestIAM-dept",
                    uid: "testiwt2",
                    uhUuid: "testiwt2"
                }
            ]
        }

        it("should set $scope.hasDeptAccount to False", () => {
            scope.displayAddModal({
                membersAttributes: memberAttributeResultsSingle,
                uhIdentifiers: member,
                listName: "Include"
            });
            expect(scope.hasDeptAccount).toBeFalse();
        });

        it("should set $scope.hasDeptAccount to True", () => {
            scope.displayAddModal({
                membersAttributes: memberDeptAttributeResultsSingle,
                uhIdentifiers: memberDept,
                listName: "Include"
            });
            expect(scope.hasDeptAccount).toBeTrue();
        });

        it("should set $scope.hasDeptAccount to False", () => {
            scope.displayAddModal({
                membersAttributes: memberAttributeResultsMulti,
                uhIdentifiers: members,
                listName: "Include"
            });
            expect(scope.hasDeptAccount).toBeFalse();
        });

        it("should set $scope.hasDeptAccount to True", () => {
            scope.displayAddModal({
                membersAttributes: memberDeptAttributeResultsMulti,
                uhIdentifiers: membersDept,
                listName: "Include"
            });
            expect(scope.hasDeptAccount).toBeTrue();
        });

        it("should concat uhIdentifiers",() => {
            scope.uhIdentifiers = member;
            scope.displayAddModal({
                membersAttributes: memberAttributeResultsSingle,
                uhIdentifiers: member,
                listName: "Include"
            });
            expect(scope.uhIdentifiers).toEqual(["testiwta"]);
        });

        it("should set $scope.listName to the parameter passed in", () => {
            scope.listName = "";
            scope.displayAddModal({
                membersAttributes: memberAttributeResultsSingle,
                uhIdentifiers: member,
                listName: "Include"
            });

            expect(scope.listName).toBe("Include");
        });

        it("should set $scope.multiAddResults", () => {
            spyOn(scope, "addInGroups");
            spyOn(scope, "initMemberDisplayName");
            scope.displayAddModal({
                membersAttributes: memberAttributeResultsSingle,
                uhIdentifiers: member,
                listName: "Include"
            });

            expect(scope.multiAddResults).toEqual(memberAttributeResultsSingle.results);
        });

        it("should call $scope.addInGroups and set $scope.initMemberDisplayName", () => {
            spyOn(scope, "addInGroups").and.callThrough();
            spyOn(scope, "initMemberDisplayName").and.callThrough();
            scope.displayAddModal({
                membersAttributes: memberAttributeResultsSingle,
                uhIdentifiers: member,
                listName: "Include"
            });

            expect(scope.addInGroups).toHaveBeenCalled();
            expect(scope.initMemberDisplayName).toHaveBeenCalled();
        });

        it("should open addModal.html", () => {
            spyOn(scope, "initMemberDisplayName").and.callThrough();

            scope.displayAddModal({
                membersAttributes: memberAttributeResultsSingle,
                uhIdentifiers: member,
                listName: "Include"
            });

            expect(scope.initMemberDisplayName).toHaveBeenCalled();
        });

        it("should open addOwnerGroupingModal.html if an owner-grouping is being added", () => {
            spyOn(uibModal, "open").and.callThrough();
            scope.addModalId = "add-owner-grouping-modal";
            scope.addModalURL = "modal/addOwnerGroupingModal";
            scope.displayAddModal({
                membersAttributes: [],
                uhIdentifiers: ownerGroupingPath,
                listName: "owners"
            });
            expect(uibModal.open).toHaveBeenCalledWith(jasmine.objectContaining({
                templateUrl: "modal/addOwnerGroupingModal",
                ariaLabelledBy: "add-owner-grouping-modal"
            }));
        });

        it("should open multiAddModal.html", () => {
            for (const mockResponse of memberAttributeResultsMulti.results) {
                mockResponse["inBasis"] = "No";
                mockResponse["inInclude"] = "No";
                mockResponse["inExclude"] = "No";
            }
            scope.displayAddModal({
                membersAttributes: memberAttributeResultsMulti,
                uhIdentifiers: members,
                listName: "Include"
            });

            expect(scope.isMultiAdd).toBeTrue();
            expect(scope.multiAddResults).toEqual(memberAttributeResultsMulti.results);
        });

        describe("Pressing 'add' or 'cancel' on add/multiAddModal", () => {
            const mockModal = {
                result: {
                    then(confirmCallback) {
                        this.confirmCallBack = confirmCallback;
                    },
                    finally(confirmCallback) {
                        this.confirmCallBack = confirmCallback;
                    }
                },
                close() {
                    this.result.confirmCallBack();
                }
            };

            beforeEach(() => {
                spyOn(gs, "addIncludeMembers").and.callThrough();
                spyOn(gs, "addExcludeMembers").and.callThrough();
                spyOn(gs, "addOwnerships").and.callThrough();
                spyOn(gs, "addAdmin").and.callThrough();
            });

            it("should not make any groupingsService call when the user presses 'cancel' on addModal.html", () => {
                scope.displayAddModal({
                    membersAttributes: memberAttributeResultsSingle,
                    uhIdentifiers: member,
                    listName: "Include"
                });

                scope.cancelAddModal();
                expect(scope.loading).toBeFalse();
                expect(gs.addIncludeMembers).not.toHaveBeenCalled();
                expect(gs.addExcludeMembers).not.toHaveBeenCalled();
                expect(gs.addOwnerships).not.toHaveBeenCalled();
                expect(gs.addAdmin).not.toHaveBeenCalled();
            });

            it("should not make any groupingsService call when the user presses 'cancel' on multiAddModal.html", () => {
                scope.displayAddModal({
                    membersAttributes: memberAttributeResultsMulti,
                    uhIdentifiers: members,
                    listName: "Include"
                });

                scope.cancelAddModal();
                expect(scope.loading).toBeFalse();
                expect(gs.addIncludeMembers).not.toHaveBeenCalled();
                expect(gs.addExcludeMembers).not.toHaveBeenCalled();
                expect(gs.addOwnerships).not.toHaveBeenCalled();
                expect(gs.addAdmin).not.toHaveBeenCalled();
            });

            it("should call gs.addOwnerGroupings when the user presses 'add' in addOwnerGroupingModal.html", () => {
                spyOn(gs, "addOwnerGroupings").and.callThrough();
                spyOn(uibModal, "open").and.returnValue(mockModal);
                scope.isOwnerGrouping = true;
                scope.displayAddModal({
                    membersAttributes: [],
                    uhIdentifiers: ownerGroupingPath,
                    listName: "owners"
                });

                scope.proceedAddModal();
                expect(scope.loading).toBeTrue();
                expect(gs.addOwnerGroupings).toHaveBeenCalled();
                scope.isOwnerGrouping = false;
            });

            it("should call gs.addIncludeMembers when the user presses 'add' in addModal.html", () => {
                spyOn(uibModal, "open").and.returnValue(mockModal);
                scope.displayAddModal({
                    membersAttributes: memberAttributeResultsSingle,
                    uhIdentifiers: member,
                    listName: "Include"
                });

                scope.proceedAddModal();
                expect(scope.loading).toBeTrue();
                expect(gs.addIncludeMembers).toHaveBeenCalled();
            });

            it("should call gs.addIncludeMembers when the user presses 'add' in multiAddModal.html", () => {
                spyOn(uibModal, "open").and.returnValue(mockModal);
                scope.displayAddModal({
                    membersAttributes: memberAttributeResultsMulti,
                    uhIdentifiers: members,
                    listName: "Include"
                });

                scope.proceedAddModal();
                expect(scope.loading).toBeTrue();
                expect(gs.addIncludeMembers).toHaveBeenCalled();
            });

            it("should call gs.addExcludeMembers when the user presses 'add' in addModal.html", () => {
                spyOn(uibModal, "open").and.returnValue(mockModal);
                scope.displayAddModal({
                    membersAttributes: memberAttributeResultsSingle,
                    uhIdentifiers: member,
                    listName: "Exclude"
                });

                scope.proceedAddModal();
                expect(scope.loading).toBeTrue();
                expect(gs.addExcludeMembers).toHaveBeenCalled();
            });

            it("should call gs.addExcludeMembers when the user presses 'add' in multiAddModal.html", () => {
                spyOn(uibModal, "open").and.returnValue(mockModal);
                scope.displayAddModal({
                    membersAttributes: memberAttributeResultsMulti,
                    uhIdentifiers: members,
                    listName: "Exclude"
                });

                scope.proceedAddModal();
                expect(scope.loading).toBeTrue();
                expect(gs.addExcludeMembers).toHaveBeenCalled();
            });

            it("should call gs.addOwnerships when the user presses 'add' in addModal.html", () => {
                spyOn(uibModal, "open").and.returnValue(mockModal);
                scope.displayAddModal({
                    membersAttributes: memberAttributeResultsSingle,
                    uhIdentifiers: member,
                    listName: "owners"
                });

                scope.proceedAddModal();
                expect(scope.loading).toBeTrue();
                expect(gs.addOwnerships).toHaveBeenCalled();
            });

            it("should call gs.addOwnerships when the user presses 'add' in multiAddModal.html", () => {
                spyOn(uibModal, "open").and.returnValue(mockModal);
                scope.displayAddModal({
                    membersAttributes: memberAttributeResultsMulti,
                    uhIdentifiers: members,
                    listName: "owners"
                });

                scope.proceedAddModal();
                expect(scope.loading).toBeTrue();
                expect(gs.addOwnerships).toHaveBeenCalled();
            });

            it("should call gs.addAdmin when the user presses 'add' in addModal.html", () => {
                spyOn(uibModal, "open").and.returnValue(mockModal);
                scope.displayAddModal({
                    membersAttributes: memberAttributeResultsSingle,
                    uhIdentifiers: member,
                    listName: "admins"
                });

                scope.proceedAddModal();
                expect(scope.loading).toBeTrue();
                expect(gs.addAdmin).toHaveBeenCalled();
            });
        });
    });

    describe("proceedAddModal", () => {
        beforeEach(() => {
            scope.addModalInstance = {
                close: () => {
                    // Mock $uib modal close
                }
            };
        });

        it("should close addModalInstance", () => {
            spyOn(scope.addModalInstance, "close").and.callThrough();
            scope.proceedAddModal();
            expect(scope.addModalInstance.close).toHaveBeenCalled();
        });
    });

    describe("cancelAddModal", () => {
        beforeEach(() => {
            scope.addModalInstance = {
                dismiss: () => {
                    // Mock $uib modal dismiss
                }
            };
        });

        it("should dismiss addModalInstance", () => {
            spyOn(scope.addModalInstance, "dismiss").and.callThrough();
            scope.cancelAddModal();
            expect(scope.addModalInstance.dismiss).toHaveBeenCalled();
        });
    });

    describe("displayImportConfirmationModal", () => {
        const mockModal = {
            result: {
                then(confirmCallback) {
                    this.confirmCallBack = confirmCallback;
                }
            },
            close() {
                this.result.confirmCallBack();
            }
        };

        it("should set $scope.listName and $scope.importSize", () => {
            scope.listName = "";
            scope.importSize = 0;
            scope.displayImportConfirmationModal("Include", ["iamtst01", "iamtst02"]);
            expect(scope.listName).toBe("Include");
            expect(scope.importSize).toBe(2);
        });

        it("should open $uibModal with modal/importConfirmationModal", () => {
            spyOn(uibModal, "open").and.returnValue(mockModal);
            scope.displayImportConfirmationModal("Include", ["iamtst01", "iamtst02"]);
            expect(uibModal.open).toHaveBeenCalledWith({
                templateUrl: "modal/importConfirmationModal",
                scope,
                backdrop: "static",
                ariaLabelledBy: "import-confirmation-modal",
            });
        });

        it("should make the correct groupingsService and member to Include/Exclude", () => {
            spyOn(uibModal, "open").and.returnValue(mockModal);
            spyOn(gs, "addIncludeMembersAsync").and.callThrough();
            spyOn(gs, "addExcludeMembersAsync").and.callThrough();

            scope.displayImportConfirmationModal("Include", ["iamtst01", "iamtst02"]);
            scope.proceedImportConfirmationModal();
            expect(gs.addIncludeMembersAsync).toHaveBeenCalled();

            scope.displayImportConfirmationModal("Exclude", ["iamtst01", "iamtst02"]);
            scope.proceedImportConfirmationModal();
            expect(gs.addExcludeMembersAsync).toHaveBeenCalled();
        });
    });

    describe("proceedImportConfirmationModal", () => {
        beforeEach(() => {
            scope.importConfirmationModalInstance = {
                close: () => {}
            };
        });

        it("should close importConfirmationModalInstance", () => {
            spyOn(scope.importConfirmationModalInstance, "close").and.callThrough();
            scope.proceedImportConfirmationModal();
            expect(scope.importConfirmationModalInstance.close).toHaveBeenCalled();
        });
    });

    describe("cancelImportConfirmationModal", () => {
        beforeEach(() => {
            scope.importConfirmationModalInstance = {
                dismiss: () => {}
            };
        });

        it("should dismiss importConfirmationModalInstance", () => {
            spyOn(scope.importConfirmationModalInstance, "dismiss").and.callThrough();
            scope.cancelImportConfirmationModal();
            expect(scope.importConfirmationModalInstance.dismiss).toHaveBeenCalled();
        });
    });

    describe("displayImportSuccessModal", () => {
        const mockModal = {
            result: {
                finally(confirmCallback) {
                    this.confirmCallBack = confirmCallback;
                }
            },
            close() {
                this.result.confirmCallBack();
            }
        };

        it("should open $uibModal with modal/importSuccessModal", () => {
            spyOn(uibModal, "open").and.returnValue(mockModal);
            scope.displayImportSuccessModal("Include", ["iamtst01", "iamtst02"]);
            expect(uibModal.open).toHaveBeenCalledWith({
                templateUrl: "modal/importSuccessModal",
                scope,
                backdrop: "static",
                ariaLabelledBy: "import-success-modal",
            });
        });

        it("should call $scope.getGroupingInformation() when the modal is closed", () => {
            spyOn(uibModal, "open").and.returnValue(mockModal);
            spyOn(scope, "getGroupingInformation");
            scope.displayImportSuccessModal("Include", ["iamtst01", "iamtst02"]);
            scope.closeImportSuccessModal();
            expect(scope.getGroupingInformation).toHaveBeenCalled();
        });
    });

    describe("closeImportSuccessModal", () => {
        beforeEach(() => {
            scope.importSuccessModalInstance = {
                close: () => {
                    // Mock $uib modal close
                }
            };
        });

        it("should close importSuccessModalInstance", () => {
            spyOn(scope.importSuccessModalInstance, "close").and.callThrough();
            scope.closeImportSuccessModal();
            expect(scope.importSuccessModalInstance.close).toHaveBeenCalled();
        });
    });

    describe("CSV/text file import", () => {
        const buildIdentifiers = (count) =>
            Array.from({ length: count }, (_, i) => `iamtst${String(i + 1).padStart(2, "0")}`);

        const createMockModal = () => {
            const mock = {
                result: {
                    then(cb, rejectedCb) {
                        mock.thenCallback = cb;
                        if (rejectedCb) {
                            mock.catchCallback = rejectedCb;
                        }
                        return mock.result;
                    },
                    finally(cb) {
                        mock.finallyCallback = cb;
                        return mock.result;
                    },
                    catch(cb) {
                        mock.catchCallback = cb;
                        return mock.result;
                    }
                },
                close() {
                    if (mock.thenCallback) {
                        mock.thenCallback();
                    }
                    if (mock.finallyCallback) {
                        mock.finallyCallback();
                    }
                },
                dismiss() {
                    if (mock.catchCallback) {
                        mock.catchCallback();
                    }
                }
            };
            return mock;
        };

        beforeEach(() => {
            scope.selectedGrouping = { path: "test:path:grouping1" };
            scope.groupingInclude = [];
            scope.groupingExclude = [];
            spyOn(uibModal, "open").and.callFake(() => createMockModal());
        });

        const importConfirmationModalCount = () => uibModal.open.calls.allArgs()
            .filter(([options]) => options.templateUrl === "modal/importConfirmationModal").length;

        describe("readTextFile", () => {
            it("should parse a CSV file, mark it as a file import, and add only the UH Number column", (done) => {
                scope.listName = "Include";
                spyOn(scope, "addMembers").and.callFake((listName, uhIdentifiers) => {
                    expect(listName).toBe("Include");
                    expect(uhIdentifiers).toEqual(["00000001", "00000002"]);
                    expect(scope.isFileImport).toBeTrue();
                    expect(scope.importFileBaseName).toBe("kfs_admins");
                    expect(scope.importSourceRows.get("00000001")).toEqual({
                        last: "One",
                        first: "User",
                        username: "user1",
                        uhNumber: "00000001",
                        email: "user1@hawaii.edu"
                    });
                    done();
                });

                const csvContent = "Last,First,Username,UH Number,Email\r\n" +
                    "One,User,user1,00000001,user1@hawaii.edu\r\n" +
                    "Two,User,user2,00000002,user2@hawaii.edu\r\n";
                const file = new File([csvContent], "kfs_admins.csv", { type: "text/csv" });
                scope.readTextFile(file);
            });

            it("should parse a text file as a file import without source-row enrichment", (done) => {
                scope.listName = "Exclude";
                spyOn(scope, "addMembers").and.callFake((listName, uhIdentifiers) => {
                    expect(listName).toBe("Exclude");
                    expect(uhIdentifiers).toEqual(["iamtst01", "iamtst02"]);
                    expect(scope.isFileImport).toBeTrue();
                    expect(scope.importFileBaseName).toBe("members");
                    expect(scope.importSourceRows.size).toBe(0);
                    done();
                });

                const file = new File(["iamtst01,iamtst02"], "members.txt", { type: "text/plain" });
                scope.readTextFile(file);
            });

            it("should strip only the trailing extension when deriving the import file base name", (done) => {
                scope.listName = "Include";
                spyOn(scope, "addMembers").and.callFake(() => {
                    expect(scope.importFileBaseName).toBe("kfs.admins.v2");
                    done();
                });

                const file = new File(["iamtst01"], "kfs.admins.v2.txt", { type: "text/plain" });
                scope.readTextFile(file);
            });

            describe("CSV row handling", () => {
                const header = "Last,First,Username,UH Number,Email";
                const rowOne = "One,User,user1,00000001,user1@hawaii.edu";
                const rowTwo = "Two,User,user2,00000002,user2@hawaii.edu";

                const readCsv = (csvContent, verify, done) => {
                    scope.listName = "Include";
                    spyOn(scope, "addMembers").and.callFake((listName, uhIdentifiers) => {
                        verify(uhIdentifiers);
                        done();
                    });
                    scope.readTextFile(new File([csvContent], "members.csv", { type: "text/csv" }));
                };

                it("should include the last row when the file has no trailing newline", (done) => {
                    readCsv([header, rowOne, rowTwo].join("\r\n"), (uhIdentifiers) => {
                        expect(uhIdentifiers).toEqual(["00000001", "00000002"]);
                        expect([...scope.importSourceRows.keys()]).toEqual(["00000001", "00000002"]);
                    }, done);
                });

                it("should include a single data row when the file has no trailing newline", (done) => {
                    readCsv([header, rowOne].join("\r\n"), (uhIdentifiers) => {
                        expect(uhIdentifiers).toEqual(["00000001"]);
                    }, done);
                });

                it("should ignore multiple trailing blank lines", (done) => {
                    readCsv([header, rowOne, rowTwo].join("\r\n") + "\r\n\r\n\r\n", (uhIdentifiers) => {
                        expect(uhIdentifiers).toEqual(["00000001", "00000002"]);
                        expect([...scope.importSourceRows.keys()]).toEqual(["00000001", "00000002"]);
                    }, done);
                });

                it("should skip blank and whitespace-only lines within the file", (done) => {
                    readCsv([header, "", rowOne, "   ", "", rowTwo].join("\r\n") + "\r\n", (uhIdentifiers) => {
                        expect(uhIdentifiers).toEqual(["00000001", "00000002"]);
                    }, done);
                });

                it("should parse LF line endings the same as CRLF", (done) => {
                    readCsv([header, rowOne, rowTwo].join("\n"), (uhIdentifiers) => {
                        expect(uhIdentifiers).toEqual(["00000001", "00000002"]);
                    }, done);
                });

                it("should skip rows without a UH Number", (done) => {
                    const csvContent = [header, rowOne, "Three,User,user3,,user3@hawaii.edu", "Four,User", rowTwo].join("\r\n");
                    readCsv(csvContent, (uhIdentifiers) => {
                        expect(uhIdentifiers).toEqual(["00000001", "00000002"]);
                        expect([...scope.importSourceRows.keys()]).toEqual(["00000001", "00000002"]);
                    }, done);
                });

                it("should key source rows by the trimmed, lowercased UH Number to match the sanitizer", (done) => {
                    readCsv([header, "Two,User,user2, USER2 ,user2@hawaii.edu"].join("\r\n"), () => {
                        expect([...scope.importSourceRows.keys()]).toEqual(["user2"]);
                        expect(scope.importSourceRows.get("user2")).toEqual({
                            last: "Two",
                            first: "User",
                            username: "user2",
                            uhNumber: "USER2",
                            email: "user2@hawaii.edu"
                        });
                    }, done);
                });

                it("should leave columns empty when a row is shorter than the header or the file lacks the column", (done) => {
                    const csvContent = ["UH Number,Email", "00000001", "00000002,user2@hawaii.edu"].join("\r\n");
                    readCsv(csvContent, () => {
                        expect(scope.importSourceRows.get("00000001")).toEqual({
                            last: "",
                            first: "",
                            username: "",
                            uhNumber: "00000001",
                            email: ""
                        });
                        expect(scope.importSourceRows.get("00000002").email).toBe("user2@hawaii.edu");
                    }, done);
                });

                it("should key rows by a UH Number that matches an Object property name", (done) => {
                    readCsv([header, "One,User,user1,constructor,user1@hawaii.edu"].join("\r\n"), () => {
                        expect([...scope.importSourceRows.keys()]).toEqual(["constructor"]);
                        expect(scope.importSourceRows.get("constructor").uhNumber).toBe("constructor");
                    }, done);
                });
            });
        });

        describe("addMembers - file import validation", () => {
            beforeEach(() => {
                spyOn(gs, "getMemberAttributeResultsAsync").and.callFake(gs.getMemberAttributeResults);
                spyOn(gs, "addIncludeMembersAsync").and.callFake((members, path, onSuccess) => onSuccess({}));
                spyOn(scope, "displayImportFileResultsModal");
                scope.isFileImport = true;
            });

            it("should skip existsInList, validate identifiers via getMemberAttributeResultsAsync, and confirm the import of only the resolvable identifiers", () => {
                spyOn(scope, "existsInList");

                scope.addMembers("Include", ["iamtst01", "iamtst02"]);

                httpBackend.expectPOST(BASE_URL + "members", ["iamtst01", "iamtst02"])
                    .respond(200, { resultCode: "FAILURE", invalid: ["iamtst02"], results: [] });
                httpBackend.flush();

                expect(scope.existsInList).not.toHaveBeenCalled();
                expect(importConfirmationModalCount()).toBe(1);
                expect(scope.importSize).toBe(1);
                expect(gs.addIncludeMembersAsync).not.toHaveBeenCalled();

                scope.proceedImportConfirmationModal();

                expect(gs.addIncludeMembersAsync).toHaveBeenCalledWith(["iamtst01"], "test:path:grouping1",
                    jasmine.any(Function), jasmine.any(Function), jasmine.any(Function),
                    jasmine.any(Function));
                expect(scope.importTotalCount).toBe(2);
                expect(scope.importSuccessCount).toBe(1);
                expect(scope.importInvalidMembers).toEqual(["iamtst02"]);
                expect(scope.displayImportFileResultsModal).toHaveBeenCalled();
            });

            it("should not add anything when the import is cancelled", () => {
                scope.addMembers("Include", ["iamtst01", "iamtst02"]);

                httpBackend.expectPOST(BASE_URL + "members", ["iamtst01", "iamtst02"])
                    .respond(200, { resultCode: "SUCCESS", invalid: [], results: [] });
                httpBackend.flush();
                scope.cancelImportConfirmationModal();

                expect(gs.addIncludeMembersAsync).not.toHaveBeenCalled();
                expect(scope.displayImportFileResultsModal).not.toHaveBeenCalled();
                expect(scope.isAddingMembers).toBeFalse();
            });

            it("should skip the add call and show the results modal directly when every identifier is invalid", () => {
                scope.addMembers("Include", ["baduser1", "baduser2"]);

                httpBackend.expectPOST(BASE_URL + "members", ["baduser1", "baduser2"])
                    .respond(200, { resultCode: "FAILURE", invalid: ["baduser1", "baduser2"], results: [] });
                httpBackend.flush();

                expect(importConfirmationModalCount()).toBe(0);
                expect(gs.addIncludeMembersAsync).not.toHaveBeenCalled();
                expect(scope.importSuccessCount).toBe(0);
                expect(scope.importInvalidMembers).toEqual(["baduser1", "baduser2"]);
                expect(scope.displayImportFileResultsModal).toHaveBeenCalled();
            });

            it("should count and list entries the sanitizer drops in file order, without sending them to the API", () => {
                scope.addMembers("Include", ["iamtst01", "!!!!!!!!", "baduser", "x"]);

                httpBackend.expectPOST(BASE_URL + "members", ["iamtst01", "baduser"])
                    .respond(200, { resultCode: "FAILURE", invalid: ["baduser"], results: [] });
                httpBackend.flush();
                scope.proceedImportConfirmationModal();

                expect(gs.addIncludeMembersAsync).toHaveBeenCalledWith(["iamtst01"], "test:path:grouping1",
                    jasmine.any(Function), jasmine.any(Function), jasmine.any(Function),
                    jasmine.any(Function));
                expect(scope.importTotalCount).toBe(4);
                expect(scope.importSuccessCount).toBe(1);
                expect(scope.importInvalidMembers).toEqual(["!!!!!!!!", "baduser", "x"]);
            });

            it("should skip the API call and show the results modal when the sanitizer drops every entry", () => {
                scope.addMembers("Include", ["!!!!", "$$$$"]);

                httpBackend.verifyNoOutstandingRequest();
                expect(gs.getMemberAttributeResultsAsync).not.toHaveBeenCalled();
                expect(scope.emptyInput).toBeFalsy();
                expect(scope.isAddingMembers).toBeFalse();
                expect(scope.importTotalCount).toBe(2);
                expect(scope.importSuccessCount).toBe(0);
                expect(scope.importInvalidMembers).toEqual(["!!!!", "$$$$"]);
                expect(importConfirmationModalCount()).toBe(0);
                expect(scope.displayImportFileResultsModal).toHaveBeenCalled();
            });

            it("should collapse entries that repeat once trimmed and lower-cased, and ignore blank entries", () => {
                scope.addMembers("Include", ["IAMTST01", " iamtst01 ", "", "   ", "iamtst02"]);

                httpBackend.expectPOST(BASE_URL + "members", ["iamtst01", "iamtst02"])
                    .respond(200, { resultCode: "SUCCESS", invalid: [], results: [] });
                httpBackend.flush();
                scope.proceedImportConfirmationModal();

                expect(gs.addIncludeMembersAsync).toHaveBeenCalledWith(["iamtst01", "iamtst02"], "test:path:grouping1",
                    jasmine.any(Function), jasmine.any(Function), jasmine.any(Function),
                    jasmine.any(Function));
                expect(scope.importTotalCount).toBe(2);
                expect(scope.importDuplicateCount).toBe(1);
                expect(scope.importSuccessCount).toBe(2);
                expect(scope.importInvalidMembers).toEqual([]);
            });

            it("should display its own results even if other members were added while it ran", () => {
                let finishImport;
                gs.addIncludeMembersAsync.and.callFake((members, path, onSuccess) => {
                    finishImport = onSuccess;
                });
                scope.addMembers("Include", ["iamtst01", "iamtst02"]);
                httpBackend.expectPOST(BASE_URL + "members", ["iamtst01", "iamtst02"])
                    .respond(200, { resultCode: "FAILURE", invalid: ["iamtst02"], results: [] });
                httpBackend.flush();
                scope.proceedImportConfirmationModal();

                // An add of other members while the import runs changes the values its results are displayed from.
                scope.isFileImport = false;
                scope.listName = "Exclude";
                scope.importTotalCount = 5;
                scope.importInvalidMembers = [];
                finishImport({});

                expect(scope.displayImportFileResultsModal).toHaveBeenCalled();
                expect(scope.listName).toBe("Include");
                expect(scope.importTotalCount).toBe(2);
                expect(scope.importSuccessCount).toBe(1);
                expect(scope.importInvalidMembers).toEqual(["iamtst02"]);
            });

            it("should treat a file of only blank entries as empty input", () => {
                scope.addMembers("Include", ["", "   "]);

                httpBackend.verifyNoOutstandingRequest();
                expect(scope.emptyInput).toBeTrue();
                expect(scope.isAddingMembers).toBeFalse();
                expect(scope.displayImportFileResultsModal).not.toHaveBeenCalled();
            });
        });

        describe("addMembers - large file import (more than threshold.MULTI_ADD entries)", () => {
            let identifiers;
            let invalidUhIdentifiers;

            const addResult = () => ({ addResults: { results: [] }, removeResults: { results: [] }, invalidUhIdentifiers });

            beforeEach(() => {
                identifiers = buildIdentifiers(threshold.MULTI_ADD + 1);
                invalidUhIdentifiers = [];
                spyOn(gs, "getMemberAttributeResultsAsync").and.callFake(gs.getMemberAttributeResults);
                spyOn(gs, "addIncludeMembersAsync").and.callFake((members, path, onSuccess) => onSuccess(addResult()));
                spyOn(gs, "addExcludeMembersAsync").and.callFake((members, path, onSuccess) => onSuccess(addResult()));
                spyOn(scope, "displayImportFileResultsModal");
                scope.isFileImport = true;
            });

            it("should open the import confirmation modal with the number of entries before sending anything", () => {
                scope.addMembers("Include", identifiers);

                httpBackend.verifyNoOutstandingRequest();
                expect(gs.getMemberAttributeResultsAsync).not.toHaveBeenCalled();
                expect(gs.addIncludeMembersAsync).not.toHaveBeenCalled();
                expect(importConfirmationModalCount()).toBe(1);
                expect(scope.importSize).toBe(threshold.MULTI_ADD + 1);
                expect(scope.listName).toBe("Include");
            });

            it("should add every entry once confirmed, without validating them first or asking again", () => {
                invalidUhIdentifiers = identifiers.slice(0, 2);
                scope.addMembers("Include", identifiers);
                scope.proceedImportConfirmationModal();

                httpBackend.verifyNoOutstandingRequest();
                expect(gs.getMemberAttributeResultsAsync).not.toHaveBeenCalled();
                expect(importConfirmationModalCount()).toBe(1);
                expect(gs.addIncludeMembersAsync).toHaveBeenCalledWith(identifiers, "test:path:grouping1",
                    jasmine.any(Function), jasmine.any(Function), jasmine.any(Function),
                    jasmine.any(Function));
                expect(scope.isAddingMembers).toBeFalse();
            });

            it("should report the entries the add could not resolve", () => {
                invalidUhIdentifiers = identifiers.slice(0, 2);
                scope.addMembers("Include", identifiers);
                scope.proceedImportConfirmationModal();

                expect(scope.importTotalCount).toBe(threshold.MULTI_ADD + 1);
                expect(scope.importSuccessCount).toBe(threshold.MULTI_ADD - 1);
                expect(scope.importInvalidMembers).toEqual(invalidUhIdentifiers);
                expect(scope.displayImportFileResultsModal).toHaveBeenCalled();
            });

            it("should report entries the sanitizer drops, in file order, without sending them", () => {
                invalidUhIdentifiers = [identifiers[2]];
                const entries = [identifiers[0], "!!!!!!!!", ...identifiers.slice(1)];
                scope.addMembers("Include", entries);
                scope.proceedImportConfirmationModal();

                expect(gs.addIncludeMembersAsync).toHaveBeenCalledWith(identifiers, "test:path:grouping1",
                    jasmine.any(Function), jasmine.any(Function), jasmine.any(Function),
                    jasmine.any(Function));
                expect(scope.importTotalCount).toBe(threshold.MULTI_ADD + 2);
                expect(scope.importSuccessCount).toBe(threshold.MULTI_ADD);
                expect(scope.importInvalidMembers).toEqual(["!!!!!!!!", identifiers[2]]);
            });

            it("should add to the Exclude list when importing into it", () => {
                scope.addMembers("Exclude", identifiers);
                scope.proceedImportConfirmationModal();

                expect(gs.addExcludeMembersAsync).toHaveBeenCalledWith(identifiers, "test:path:grouping1",
                    jasmine.any(Function), jasmine.any(Function), jasmine.any(Function),
                    jasmine.any(Function));
                expect(gs.addIncludeMembersAsync).not.toHaveBeenCalled();
                expect(scope.listName).toBe("Exclude");
            });

            it("should add to the grouping that was open when the import started", () => {
                scope.addMembers("Include", identifiers);
                scope.selectedGrouping = { path: "test:path:grouping2" };
                scope.proceedImportConfirmationModal();

                expect(gs.addIncludeMembersAsync).toHaveBeenCalledWith(identifiers, "test:path:grouping1",
                    jasmine.any(Function), jasmine.any(Function), jasmine.any(Function),
                    jasmine.any(Function));
            });

            it("should not add anything when the import is cancelled", () => {
                scope.addMembers("Include", identifiers);
                scope.cancelImportConfirmationModal();

                httpBackend.verifyNoOutstandingRequest();
                expect(gs.getMemberAttributeResultsAsync).not.toHaveBeenCalled();
                expect(gs.addIncludeMembersAsync).not.toHaveBeenCalled();
                expect(scope.isAddingMembers).toBeFalse();
            });

            it("should report that nothing was imported when no entry is valid", () => {
                invalidUhIdentifiers = identifiers;
                scope.addMembers("Include", identifiers);
                scope.proceedImportConfirmationModal();

                expect(scope.importSuccessCount).toBe(0);
                expect(scope.importInvalidMembers).toEqual(identifiers);
                expect(scope.displayImportFileResultsModal).toHaveBeenCalled();
            });

            it("should display its own results even if other members were added or imported while it ran", () => {
                let finishImport;
                gs.addIncludeMembersAsync.and.callFake((members, path, onSuccess) => {
                    finishImport = onSuccess;
                });
                const sourceRows = new Map();
                scope.importSourceRows = sourceRows;
                scope.importFileBaseName = "large_import";
                // The file repeats its first entry once.
                scope.addMembers("Include", [...identifiers, identifiers[0]]);
                scope.proceedImportConfirmationModal();

                // Adding or importing other members while the import runs changes the values its results are
                // displayed from.
                scope.isFileImport = false;
                scope.listName = "Exclude";
                scope.importTotalCount = 1;
                scope.importDuplicateCount = 0;
                scope.importSourceRows = new Map();
                scope.importFileBaseName = "other_import";
                invalidUhIdentifiers = [identifiers[0]];
                finishImport(addResult());

                expect(scope.displayImportFileResultsModal).toHaveBeenCalled();
                expect(scope.listName).toBe("Include");
                expect(scope.importTotalCount).toBe(threshold.MULTI_ADD + 1);
                expect(scope.importDuplicateCount).toBe(1);
                expect(scope.importSourceRows).toBe(sourceRows);
                expect(scope.importFileBaseName).toBe("large_import");
                expect(scope.importSuccessCount).toBe(threshold.MULTI_ADD);
                expect(scope.importInvalidMembers).toEqual([identifiers[0]]);
            });

            it("should show how far the import has gotten while it runs, and stop showing it when it ends", () => {
                let reportProgress;
                let finishImport;
                gs.addIncludeMembersAsync.and.callFake((members, path, onSuccess, onError, modal, onProgress) => {
                    reportProgress = onProgress;
                    finishImport = onSuccess;
                });
                scope.addMembers("Include", identifiers);
                scope.proceedImportConfirmationModal();

                expect(scope.waitingForImportResponse).toBeTrue();
                expect(scope.importProgress).toBeNull();

                reportProgress({ phase: "ADDING", done: 250, total: threshold.MULTI_ADD + 1 });
                expect(scope.importProgress)
                    .toEqual({ phase: "ADDING", done: 250, total: threshold.MULTI_ADD + 1, listName: "Include" });
                expect(scope.importProgressText(scope.importProgress))
                    .toBe(`Adding 250 of ${threshold.MULTI_ADD + 1} members to the Include list...`);

                finishImport(addResult());
                expect(scope.importProgress).toBeNull();
                expect(scope.displayImportFileResultsModal).toHaveBeenCalled();
            });

            it("should stop showing how far the import has gotten when it fails", () => {
                spyOn(scope, "displayApiErrorModal");
                let reportProgress;
                let failImport;
                gs.addExcludeMembersAsync.and.callFake((members, path, onSuccess, onError, modal, onProgress) => {
                    reportProgress = onProgress;
                    failImport = onError;
                });
                scope.addMembers("Exclude", identifiers);
                scope.proceedImportConfirmationModal();

                reportProgress({ phase: "VALIDATING", done: 1000, total: 12412 });
                expect(scope.importProgress.listName).toBe("Exclude");

                failImport({ status: 503 });
                expect(scope.importProgress).toBeNull();
                expect(scope.displayApiErrorModal).toHaveBeenCalled();
                expect(scope.displayImportFileResultsModal).not.toHaveBeenCalled();
            });

            it("should validate an import of exactly threshold.MULTI_ADD entries before confirming it", () => {
                const smallImport = buildIdentifiers(threshold.MULTI_ADD);
                scope.addMembers("Include", smallImport);

                expect(importConfirmationModalCount()).toBe(0);
                httpBackend.expectPOST(BASE_URL + "members", smallImport)
                    .respond(200, { resultCode: "SUCCESS", invalid: [], results: [] });
                httpBackend.flush();

                expect(importConfirmationModalCount()).toBe(1);
                expect(scope.importSize).toBe(threshold.MULTI_ADD);
                expect(gs.addIncludeMembersAsync).not.toHaveBeenCalled();
            });
        });

        describe("import results for 11 total members", () => {
            const identifiers = buildIdentifiers(11);

            const runImport = (invalid) => {
                spyOn(gs, "getMemberAttributeResultsAsync").and.callFake(gs.getMemberAttributeResults);
                spyOn(gs, "addIncludeMembersAsync").and.callFake((members, path, onSuccess) => {
                    onSuccess({ addResults: { results: [] }, removeResults: { results: [] } });
                });
                spyOn(scope, "displayImportFileResultsModal").and.callThrough();

                scope.isFileImport = true;
                scope.addMembers("Include", identifiers);

                httpBackend.expectPOST(BASE_URL + "members", identifiers)
                    .respond(200, { resultCode: invalid.length ? "FAILURE" : "SUCCESS", invalid, results: [] });
                httpBackend.flush();

                const validIdentifiers = identifiers.filter((id) => !invalid.includes(id));
                if (!_.isEmpty(validIdentifiers)) {
                    scope.proceedImportConfirmationModal();
                }
            };

            it("should import all 11 members when there are 0 bad entries", () => {
                runImport([]);
                expect(scope.importTotalCount).toBe(11);
                expect(scope.importSuccessCount).toBe(11);
                expect(scope.importInvalidMembers).toEqual([]);
                expect(scope.displayImportFileResultsModal).toHaveBeenCalled();
            });

            it("should report a short, listable set of bad entries when there are 10 bad entries", () => {
                const invalid = identifiers.slice(0, 10);
                runImport(invalid);
                expect(scope.importSuccessCount).toBe(1);
                expect(scope.importInvalidMembers).toEqual(invalid);
                expect(scope.importInvalidMembers.length).toBeLessThanOrEqual(threshold.MAX_LIST_SIZE);
            });

            it("should report zero successes and exceed the short-list threshold when all 11 entries are bad", () => {
                runImport(identifiers);
                expect(scope.importSuccessCount).toBe(0);
                expect(scope.importInvalidMembers).toEqual(identifiers);
                expect(scope.importInvalidMembers.length).toBeGreaterThan(threshold.MAX_LIST_SIZE);
                expect(scope.displayImportFileResultsModal).toHaveBeenCalled();
            });
        });

        describe("import results matrix (row counts vs. threshold.MAX_LIST_SIZE, all-bad/all-good/mixed, with/without repeats)", () => {
            // "Good" identifiers resolve via getMemberAttributeResultsAsync; "bad" ones come back in res.invalid.
            const buildBadIdentifiers = (count) =>
                Array.from({ length: count }, (_, i) => `badtst${String(i + 1).padStart(2, "0")}`);

            // Runs one CSV/text import through addMembers -> getMemberAttributeResultsAsync -> (optionally)
            // proceedImportConfirmationModal -> the add -> the import's results, exactly as a real import would.
            // Repeated identifiers are collapsed before the API is called, so it only ever sees each one once.
            const runImport = (identifiers, invalid) => {
                const distinctIdentifiers = [...new Set(identifiers)];
                spyOn(gs, "getMemberAttributeResultsAsync").and.callFake(gs.getMemberAttributeResults);
                spyOn(gs, "addIncludeMembersAsync").and.callFake((members, path, onSuccess) => {
                    onSuccess({ addResults: { results: [] }, removeResults: { results: [] } });
                });
                spyOn(scope, "displayImportFileResultsModal").and.callThrough();

                scope.isFileImport = true;
                scope.addMembers("Include", identifiers);

                httpBackend.expectPOST(BASE_URL + "members", distinctIdentifiers)
                    .respond(200, { resultCode: invalid.length ? "FAILURE" : "SUCCESS", invalid, results: [] });
                httpBackend.flush();

                const validIdentifiers = distinctIdentifiers.filter((id) => !invalid.includes(id));
                if (!_.isEmpty(validIdentifiers)) {
                    scope.proceedImportConfirmationModal();
                }
                return validIdentifiers;
            };

            // Asserts the counts/lists every scenario below shares, given the raw identifiers fed into
            // addMembers and the subset the mocked backend reports as invalid. Repeats count once.
            const expectCounts = (identifiers, invalid) => {
                const distinctIdentifiers = [...new Set(identifiers)];
                const validIdentifiers = distinctIdentifiers.filter((id) => !invalid.includes(id));
                expect(scope.importTotalCount).toBe(distinctIdentifiers.length);
                expect(scope.importDuplicateCount).toBe(identifiers.length - distinctIdentifiers.length);
                expect(scope.importInvalidMembers).toEqual(invalid);
                expect(scope.importSuccessCount).toBe(validIdentifiers.length);
                expect(scope.displayImportFileResultsModal).toHaveBeenCalled();
                if (_.isEmpty(validIdentifiers)) {
                    expect(gs.addIncludeMembersAsync).not.toHaveBeenCalled();
                } else {
                    expect(gs.addIncludeMembersAsync).toHaveBeenCalledWith(validIdentifiers, "test:path:grouping1",
                        jasmine.any(Function), jasmine.any(Function), jasmine.any(Function),
                        jasmine.any(Function));
                }
            };

            // Row counts below (7 / 10 / 12) straddle threshold.MAX_LIST_SIZE (10): 7 stays under it, 10 sits
            // exactly on it, 12 goes over it - the boundary that decides whether importInvalidMembers is
            // short enough to list in the results modal (see importFileResultsModal.html).
            [
                { label: "< 10 rows", total: 7 },
                { label: "10 rows", total: 10 },
                { label: "> 10 rows", total: 12 }
            ].forEach(({ label, total }) => {
                describe(`${label} (${total} total)`, () => {
                    it("all bad entries", () => {
                        const identifiers = buildBadIdentifiers(total);
                        runImport(identifiers, identifiers);
                        expectCounts(identifiers, identifiers);
                        expect(scope.importSuccessCount).toBe(0);
                        expect(scope.importInvalidMembers.length)
                            [total > threshold.MAX_LIST_SIZE ? "toBeGreaterThan" : "toBeLessThanOrEqual"](threshold.MAX_LIST_SIZE);
                    });

                    it("all good entries, with repeats", () => {
                        // Repeat the first two identifiers so the file has duplicate good rows, keeping
                        // the total row count fixed at `total`.
                        const unique = buildIdentifiers(total - 2);
                        const identifiers = [...unique, unique[0], unique[1]];
                        runImport(identifiers, []);
                        expectCounts(identifiers, []);
                        // A repeated identifier is added, and counted, once.
                        expect(scope.importSuccessCount).toBe(total - 2);
                        expect(scope.importDuplicateCount).toBe(2);
                    });

                    it("all good entries, no repeats", () => {
                        const identifiers = buildIdentifiers(total);
                        runImport(identifiers, []);
                        expectCounts(identifiers, []);
                        expect(scope.importSuccessCount).toBe(total);
                    });

                    it("mix of bad and good entries, with good repeats", () => {
                        const half = Math.floor(total / 2);
                        // half-1 unique good identifiers plus one repeat of the first, so `half` good rows total.
                        const uniqueGood = buildIdentifiers(half - 1);
                        const good = [...uniqueGood, uniqueGood[0]];
                        const bad = buildBadIdentifiers(total - half);
                        const identifiers = [...good, ...bad];

                        runImport(identifiers, bad);
                        expectCounts(identifiers, bad);
                        // The repeated good identifier is added, and counted, once.
                        expect(scope.importSuccessCount).toBe(half - 1);
                        expect(scope.importDuplicateCount).toBe(1);
                    });

                    it("mix of bad and good entries, no good repeats", () => {
                        const half = Math.floor(total / 2);
                        const good = buildIdentifiers(half);
                        const bad = buildBadIdentifiers(total - half);
                        const identifiers = [...good, ...bad];

                        runImport(identifiers, bad);
                        expectCounts(identifiers, bad);
                        expect(scope.importSuccessCount).toBe(half);
                    });
                });
            });
        });

        describe("displayImportFileResultsModal", () => {
            const mockModal = {
                result: {
                    finally(cb) {
                        this.confirmCallBack = cb;
                    }
                },
                close() {
                    this.result.confirmCallBack();
                }
            };

            it("should open $uibModal with modal/importFileResultsModal", () => {
                uibModal.open.and.returnValue(mockModal);
                scope.displayImportFileResultsModal();
                expect(uibModal.open).toHaveBeenCalledWith({
                    templateUrl: "modal/importFileResultsModal",
                    scope,
                    backdrop: "static",
                    ariaLabelledBy: "import-file-results-modal"
                });
            });

            it("should refresh the grouping and clear member input when the modal is closed", () => {
                uibModal.open.and.returnValue(mockModal);
                spyOn(scope, "getGroupingInformation");
                scope.manageMembers = "iamtst01";

                scope.displayImportFileResultsModal();
                scope.closeImportFileResultsModal();

                expect(scope.getGroupingInformation).toHaveBeenCalled();
                expect(scope.manageMembers).toBe("");
            });
        });

        describe("closeImportFileResultsModal", () => {
            beforeEach(() => {
                scope.importFileResultsModalInstance = {
                    close: () => {}
                };
            });

            it("should close importFileResultsModalInstance", () => {
                spyOn(scope.importFileResultsModalInstance, "close").and.callThrough();
                scope.closeImportFileResultsModal();
                expect(scope.importFileResultsModalInstance.close).toHaveBeenCalled();
            });
        });

        describe("downloadNotFoundMembers", () => {
            beforeEach(() => {
                scope.importFileBaseName = "kfs_admins";
                scope.importInvalidMembers = ["00000009", "unknownuser"];
                scope.importSourceRows = new Map([
                    ["00000009", { last: "Nine", first: "User", username: "user9", uhNumber: "00000009", email: "" }]
                ]);
            });

            const dataUriPrefix = "data:text/csv;charset=utf-8,";

            // Runs the download with a stubbed anchor and returns it along with the decoded CSV payload
            const downloadAndDecode = () => {
                const mockElement = document.createElement("a");
                spyOn(document, "createElement").and.returnValue(mockElement);
                spyOn(mockElement, "click");

                scope.downloadNotFoundMembers();

                expect(mockElement.href.startsWith(dataUriPrefix)).toBeTrue();
                return {
                    mockElement,
                    csv: decodeURIComponent(mockElement.href.substring(dataUriPrefix.length))
                };
            };

            it("should download a CSV enriched with original row data, falling back to the bare identifier", () => {
                const { mockElement, csv } = downloadAndDecode();

                expect(csv).toBe(
                    "Last,First,Username,UH Number,Email\r\n" +
                    "Nine,User,user9,00000009,\r\n" +
                    ",,,unknownuser,\r\n"
                );
                expect(mockElement.download).toBe("kfs_admins-not-found.csv");
            });

            it("should quote cells containing commas, quotes, or newlines and double embedded quotes", () => {
                scope.importInvalidMembers = ["00000007"];
                scope.importSourceRows = new Map([
                    ["00000007", {
                        last: "Smith, Jr.",
                        first: "A \"Al\"",
                        username: "line\nbreak",
                        uhNumber: "00000007",
                        email: ""
                    }]
                ]);

                const { csv } = downloadAndDecode();

                expect(csv).toBe(
                    "Last,First,Username,UH Number,Email\r\n" +
                    "\"Smith, Jr.\",\"A \"\"Al\"\"\",\"line\nbreak\",00000007,\r\n"
                );
            });

            it("should not truncate or corrupt the download when a cell contains #, &, or %", () => {
                scope.importInvalidMembers = ["00000008"];
                scope.importSourceRows = new Map([
                    ["00000008", { last: "Smith #2 & Co", first: "100%", username: "", uhNumber: "00000008", email: "" }]
                ]);

                const { mockElement, csv } = downloadAndDecode();

                expect(mockElement.href).not.toContain("#");
                expect(csv).toBe(
                    "Last,First,Username,UH Number,Email\r\n" +
                    "Smith #2 & Co,100%,,00000008,\r\n"
                );
            });
        });
    });

    describe("returnMemberObject", () => {
        beforeEach(() => {
            scope.groupingInclude = [{
                name: "iamtst01",
                uhUuid: "iamtst01",
                uid: "iamtst01"
            }];

            scope.groupingExclude = [{
                name: "iamtst02",
                uhUuid: "iamtst02",
                uid: "iamtst02"
            }];

            scope.groupingOwners = [
                {
                    name: "iamtst03",
                    uhUuid: "iamtst03",
                    uid: "iamtst03"
                },
                {
                    name: "testOwnerGrouping",
                }
            ];

            scope.adminsList = [{
                name: "iamtst04",
                uhUuid: "iamtst04",
                uid: "iamtst04"
            }];
        });

        it("should return the member object found in the Include list", () => {
            expect(scope.returnMemberObject("iamtst01", "Include")).toEqual(scope.groupingInclude[0]);
        });

        it("should return the member object found in the Exclude list", () => {
            expect(scope.returnMemberObject("iamtst02", "Exclude")).toEqual(scope.groupingExclude[0]);
        });

        it("should return the member object found in the owners list", () => {
            expect(scope.returnMemberObject("iamtst03", "owners")).toEqual(scope.groupingOwners[0]);
        });

        it("should return the member object found in the admins list", () => {
            expect(scope.returnMemberObject("iamtst04", "admins")).toEqual(scope.adminsList[0]);
        });

        it("should return undefined when member is not found in the list", () => {
            expect(scope.returnMemberObject("iamtst01", "Exclude")).toBeUndefined();
        });

        it("should return undefined with incorrect listName", () => {
            expect(scope.returnMemberObject("iamtst01", "bogus")).toBeUndefined();
        });

        it("should find and return an owner-grouping when searching for one", () => {
            scope.groupingName = "testOwnerGrouping";
            scope.isOwnerGrouping = true;
            expect(scope.returnMemberObject("testOwnerGrouping", "owners")).toEqual(scope.groupingOwners[1]);
            scope.isOwnerGrouping = false;
        })
    });

    describe("fetchMemberProperties", () => {
        let members = [];
        beforeEach(() => {
            scope.groupingInclude = [
                {
                    name: "iamtst01",
                    uhUuid: "iamtst01",
                    uid: "iamtst01"
                },
                {
                    name: "iamtst02",
                    uhUuid: "iamtst02",
                    uid: "iamtst02"
                }
            ];
        });

        it("should return true when members are in the list", () => {
            members = ["iamtst01"];
            expect(scope.fetchMemberProperties(members, "Include")).toBeTrue();
            expect(scope.membersNotInList).toEqual("");
        });

        it("should return true when all members are in the list", () => {
            members = ["iamtst01", "iamtst02"];
            expect(scope.fetchMemberProperties(members, "Include")).toBeTrue();
            expect(scope.membersNotInList).toEqual("");
        });

        it("should return true although some members are not in the list", () => {
            members = ["iamtst01", "iamtst03", "iamtst04"];
            expect(scope.fetchMemberProperties(members, "Include")).toBeTrue();
            expect(scope.membersNotInList).toEqual("iamtst03, iamtst04");
        });

        it("should return false when members are not in the list", () => {
            members = ["iamtst03", "iamtst04"];
            expect(scope.fetchMemberProperties(members, "Include")).toBeFalse();
            expect(scope.membersNotInList).toEqual("iamtst03, iamtst04");
        });
    });

    describe("removeMembers", () => {
        it("should set the appropriate $scope.listName", () => {
            scope.listName = "";
            scope.membersToModify = "iamtst01";
            scope.removeMembers("Include");
            expect(scope.listName).toEqual("Include");
        });

        it("should set membersToModify to manageMembers", () => {
            scope.membersInCheckboxList = {
                "iamtst01": true,
                "iamtst02": false,
                "iamtst03": true
            };
            scope.manageMembers = "iamtst01, iamtst02";
            spyOn(scope, "fetchMemberProperties").and.returnValue(true);
            spyOn(scope, "displayRemoveModal");
            scope.removeMembers(scope.listName);
            expect(scope.membersToModify).toBe(scope.manageMembers);
        });

        it("should set membersToModify to extractSelectedUsersFromCheckboxes", () => {
            scope.membersInCheckboxList = {
                "iamtst01": true,
                "iamtst02": false,
                "iamtst03": true
            };
            scope.removeMembers(scope.listName);
            expect(scope.membersToModify).toBe(scope.extractSelectedUsersFromCheckboxes(scope.membersInCheckboxList));
        });

        it("should set emptyInput to true if membersToModify is empty", () => {
            scope.manageMembers = "";
            scope.membersToModify = "";
            scope.emptyInput = false;
            scope.removeMembers(scope.listName);
            expect(scope.emptyInput).toBeTrue();
        });

        it("should call displayRemoveModal", () => {
            scope.groupingInclude = [{
                name: "iamtst01",
                uid: "iamtst01",
                uhUuid: "iamtst01"
            }];
            scope.manageMembers = "iamtst01";
            spyOn(scope, "displayRemoveModal");
            spyOn(scope, "displayDynamicModal");
            scope.removeMembers("Include");
            expect(scope.membersToModify).toEqual("iamtst01");
            expect(scope.displayRemoveModal).toHaveBeenCalled();
        });

        it("should call displayDynamicModal when member does not exist in list", () => {
            scope.groupingInclude = [{
                name: "iamtst01",
                uid: "iamtst01",
                uhUuid: "iamtst01"
            }];
            scope.manageMembers = "iamtst02";
            spyOn(scope, "displayRemoveModal");
            spyOn(scope, "displayDynamicModal");
            scope.removeMembers("Include");
            expect(scope.membersToModify).toEqual("iamtst02");
            expect(scope.displayRemoveModal).not.toHaveBeenCalled();
            expect(scope.displayDynamicModal).toHaveBeenCalled();
        });

        it("should call displayRemoveErrorModal when removing the last direct user owner", () => {
            scope.groupingOwners = [{
                name: "iamtst03",
                uid: "iamtst03",
                uhUuid: "iamtst03"
            }];
            scope.manageMembers = "iamtst03";
            scope.directUserOwnersCount = 1;
            spyOn(scope, "displayRemoveErrorModal");
            scope.removeMembers("owners");
            expect(scope.displayRemoveErrorModal).toHaveBeenCalled();
        });

        it("should call displayRemoveErrorModal when removing the last direct user owner even with an owner-grouping", () => {
            scope.groupingOwners = [
                {
                    name: "iamtst03",
                    uid: "iamtst03",
                    uhUuid: "iamtst03"
                },
                {
                    name: "testOwnerGrouping",
                    ownerGroupingPath: "test-owner-path"
                }
            ];
            scope.manageMembers = "iamtst03";
            scope.directUserOwnersCount = 1;
            spyOn(scope, "displayRemoveErrorModal");
            scope.removeMembers("owners");
            expect(scope.displayRemoveErrorModal).toHaveBeenCalled();
        });
    });

    describe("displayRemoveModal", () => {
        let options;
        const mockModal = {
            result: {
                then(confirmCallback) {
                    this.confirmCallBack = confirmCallback;
                }
            },
            close() {
                this.result.confirmCallBack();
            }
        };

        beforeEach(() => {
            scope.groupingInclude = [
                {
                    name: "iamtst01",
                    uid: "iamtst01",
                    uhUuid: "iamtst01"
                },
                {
                    name: "iamtst02",
                    uid: "iamtst02",
                    uhUuid: "iamtst02"
                }
            ];

            scope.groupingExclude = [
                {
                    name: "iamtst03",
                    uid: "iamtst03",
                    uhUuid: "iamtst03"
                },
                {
                    name: "iamtst04",
                    uid: "iamtst04",
                    uhUuid: "iamtst04"
                }
            ];

            scope.groupingOwners = [
                {
                    name: "iamtst05",
                    uid: "iamtst05",
                    uhUuid: "iamtst05"
                },
                {
                    name: "iamtst06",
                    uid: "iamtst06",
                    uhUuid: "iamtst06"
                }
            ];
        });

        it("should set scope.removeInputError to true when no users are given", () => {
            options = { listName: "Include" };
            scope.removeInputError = false;
            scope.displayRemoveModal(options);
            expect(scope.removeInputError).toBeTrue();
        });

        it("should open uibModal with removeModal template when removing 1 user", () => {
            spyOn(scope, "initMemberDisplayName");
            spyOn(uibModal, "open").and.returnValue(mockModal);

            options = {
                membersToRemove: { name: "iamtst01", uid: "iamtst01", uhUuid: "iamtst01" },
                listName: "Include"
            };
            scope.displayRemoveModal(options);
            expect(scope.initMemberDisplayName).toHaveBeenCalled();
            expect(scope.membersToRemove).toEqual(["iamtst01"]);
            expect(scope.isMultiRemove).toBeFalse();
            expect(uibModal.open).toHaveBeenCalledWith({
                templateUrl: "modal/removeModal",
                backdrop: "static",
                scope,
                ariaLabelledBy: "remove-modal",
            });
            spyOn(gs, "removeIncludeMembers").and.callThrough();
            scope.proceedRemoveModal();
            expect(gs.removeIncludeMembers).toHaveBeenCalled();

            options = { membersToRemove: ["iamtst03"], listName: "Exclude" };
            scope.displayRemoveModal(options);
            expect(scope.initMemberDisplayName).toHaveBeenCalled();
            expect(scope.membersToRemove).toEqual(["iamtst03"]);
            expect(scope.isMultiRemove).toBeFalse();
            expect(uibModal.open).toHaveBeenCalledWith({
                templateUrl: "modal/removeModal",
                backdrop: "static",
                scope,
                ariaLabelledBy: "remove-modal",
            });
            spyOn(gs, "removeExcludeMembers").and.callThrough();
            scope.proceedRemoveModal();
            expect(gs.removeExcludeMembers).toHaveBeenCalled();
        });

        it("should open uibModal with multiRemoveModal template when removing more than 1 user", () => {
            spyOn(uibModal, "open").and.returnValue(mockModal);
            spyOn(gs, "removeIncludeMembers").and.callThrough();
            spyOn(gs, "removeExcludeMembers").and.callThrough();

            options = { membersToRemove: ["iamtst01", "iamtst02"], listName: "Include" };
            scope.displayRemoveModal(options);
            expect(scope.membersToRemove).toEqual(["iamtst01", "iamtst02"]);
            expect(scope.isMultiRemove).toBeTrue();
            expect(uibModal.open).toHaveBeenCalledWith({
                templateUrl: "modal/multiRemoveModal",
                backdrop: "static",
                scope,
                ariaLabelledBy: "remove-modal",
            });
            scope.proceedRemoveModal();
            expect(gs.removeIncludeMembers).toHaveBeenCalled();

            options = { membersToRemove: ["iamtst03", "iamtst04"], listName: "Exclude" };
            scope.displayRemoveModal(options);
            expect(scope.membersToRemove).toEqual(["iamtst03", "iamtst04"]);
            expect(scope.isMultiRemove).toBeTrue();
            expect(uibModal.open).toHaveBeenCalledWith({
                templateUrl: "modal/multiRemoveModal",
                backdrop: "static",
                scope,
                ariaLabelledBy: "remove-modal",
            });
            scope.proceedRemoveModal();
            expect(gs.removeExcludeMembers).toHaveBeenCalled();
        });

        it("should open the removeOwnerGrouping.html modal when removing an owner-grouping", () => {
            spyOn(uibModal, "open").and.callThrough();
            scope.removeModalId = "remove-owner-grouping-modal";
            scope.removeModalURL = "modal/removeOwnerGroupingModal";
            scope.isOwnerGrouping = true;
            scope.displayRemoveModal({
                membersToRemove: ["test-owner-path"],
                listName: "owners"
            });
            expect(uibModal.open).toHaveBeenCalledWith(jasmine.objectContaining({
                templateUrl: "modal/removeOwnerGroupingModal",
                ariaLabelledBy: "remove-owner-grouping-modal"
            }));
            scope.isOwnerGrouping = false;
        });

        it("should call gs.removeOwnerGroupings when removing an owner-grouping", () => {
            spyOn(gs, "removeOwnerGroupings").and.callThrough();
            spyOn(uibModal, "open").and.returnValue(mockModal);
            scope.isOwnerGrouping = true;
            scope.displayRemoveModal({
                membersToRemove: ["test-owner-path"],
                listName: "owners"
            });

            scope.proceedRemoveModal();
            expect(scope.loading).toBeTrue();
            expect(gs.removeOwnerGroupings).toHaveBeenCalled();
            scope.isOwnerGrouping = false;
        });
    });

    describe("proceedRemoveModal", () => {
        beforeEach(() => {
            scope.removeModalInstance = {
                close: () => {
                    // Mock $uib modal close
                }
            };
        });

        it("should close removeModalInstance", () => {
            spyOn(scope.removeModalInstance, "close").and.callThrough();
            scope.proceedRemoveModal();
            expect(scope.removeModalInstance.close).toHaveBeenCalled();
        });
    });

    describe("cancelRemoveModal", () => {
        beforeEach(() => {
            scope.removeModalInstance = {
                dismiss: () => {
                    // Mock $uib modal dismiss
                }
            };
        });

        it("should dismiss removeModalInstance", () => {
            spyOn(scope.removeModalInstance, "dismiss").and.callThrough();
            scope.cancelRemoveModal();
            expect(scope.removeModalInstance.dismiss).toHaveBeenCalled();
        });

        it("should clear all checkboxes in a grouping", () => {
            scope.pageSelected = true;
            scope.membersInCheckboxList = {"testiwta": true, "testiwtb": true, "testiwtc": true};
            scope.cancelRemoveModal();
            _.forOwn(scope.membersInCheckboxList, (value) => {
                expect(value).toBeFalse()});
            expect(scope.pageSelected).toBeFalse();
        });

        it("should clear multiRemoveResults", () => {
            scope.multiRemoveResults = [{uid: "testiwta", uhUuid: "99997010", name: "Testf-iwt-a TestIAM-staff"}];
            scope.cancelRemoveModal();
            expect(scope.multiRemoveResults).toEqual([]);
        });
    });

    describe("removeMemberWithTrashcan", () => {
        it("should call displayRemoveModal", () => {
            let listName = "Include";
            spyOn(scope, "displayRemoveModal");
            scope.removeMemberWithTrashcan(listName, 0, 0);
            expect(scope.displayRemoveModal).toHaveBeenCalled();
        });
    });

    describe("removeOwnerWithTrashcan", () => {
        it("should display the remove modal if groupingOwners length > 1", () => {
            scope.groupingOwners = [
                {
                    name: "iamtst01",
                    uid: "iamtst01",
                    uhUuid: "iamtst01"
                },
                {
                    name: "iamtst02",
                    uid: "iamtst02",
                    uhUuid: "iamtst02"
                }
            ];
            spyOn(scope, "displayRemoveModal");
            scope.removeOwnerWithTrashcan(0, 0);
            expect(scope.displayRemoveModal).toHaveBeenCalled();
        });

        it("should display the remove error modal if directUserOwnersCount is 1", () => {
            scope.groupingOwners = [{
                name: "iamtst01",
                uid: "iamtst01",
                uhUuid: "iamtst01"
            }];
            scope.directUserOwnersCount = 1;
            spyOn(scope, "displayRemoveErrorModal");
            scope.removeOwnerWithTrashcan(0, 0);
            expect(scope.displayRemoveErrorModal).toHaveBeenCalledWith("owner");
        });
    });

    describe("removeOwnerGroupingWithTrashcan", () => {
        it("should display the removeOwnerGroupingModal if groupingOwners length > 1", () => {
            scope.groupingOwners = [
                {
                    name: "iamtst01",
                    uid: "iamtst01",
                    uhUuid: "iamtst01"
                },
                {
                    name: "iamtst02",
                    uid: "iamtst02",
                    uhUuid: "iamtst02"
                },
                {
                    name: "testOwnerGrouping",
                    ownerGroupingPath: "test-owner-path"
                }
            ];
            spyOn(scope, "displayRemoveModal");
            scope.isOwnerGrouping = true;
            scope.removeOwnerGroupingWithTrashcan("test-owner-path", "testOwnerGrouping");
            expect(scope.displayRemoveModal).toHaveBeenCalledWith({
                membersToRemove: ["test-owner-path"],
                listName: "owners"
            });
            scope.isOwnerGrouping = false;
        });

        it("should display the remove error modal if groupingOwners < 1", () => {
            scope.groupingOwners = [{
                name: "testOwnerGrouping",
                ownerGroupingPath: "test-owner-path"
            }];
            spyOn(scope, "displayRemoveErrorModal");
            scope.removeOwnerGroupingWithTrashcan("test-owner-path", "testOwnerGrouping");
            expect(scope.displayRemoveErrorModal).toHaveBeenCalledWith("owner");
        });
    });

    describe("displayRemoveErrorModal", () => {
        it("should set userType to userType that is passed in", () => {
            expect(scope.userType).toBeUndefined();
            scope.displayRemoveErrorModal("admin");
            expect(scope.userType).toBe("admin");
        });

        it("should check that removeErrorModalInstance is displayed", () => {
            spyOn(uibModal, "open").and.callThrough();
            scope.displayRemoveErrorModal("test");
            expect(uibModal.open).toHaveBeenCalled();
        });
    });

    describe("closeRemoveErrorModal", () => {
        beforeEach(() => {
            scope.displayRemoveErrorModal("testString");
        });

        it("should close removeErrorModalInstance", () => {
            spyOn(scope.removeErrorModalInstance, "close").and.callThrough();
            scope.closeRemoveErrorModal();
            expect(scope.removeErrorModalInstance.close).toHaveBeenCalled();
        });
    });

    describe("showWarningRemovingSelf", () => {
        describe("removing self from a list", () => {
            beforeEach(() => {
                scope.currentUser = { uid: "iamtst01", uhUuid: "iamtst01" };
                scope.membersToRemove = ["iamtst01"];
            });

            it("should warn the user if removing from the owners list", () => {
                scope.listName = "owners";
                expect(scope.showWarningRemovingSelf()).toBe(true);
            });

            it("should warn the user if removing from the admins list", () => {
                scope.listName = "admins";
                expect(scope.showWarningRemovingSelf()).toBe(true);
            });

            it("should not warn the user if removing from the Include list", () => {
                scope.listName = "Include";
                expect(scope.showWarningRemovingSelf()).toBe(false);
            });

            it("should not warn the user if removing from the Exclude list", () => {
                scope.listName = "Exclude";
                expect(scope.showWarningRemovingSelf()).toBe(false);
            });
        });
    });

    describe("displayResetGroupModal", () => {
        let options = { user: "testUser", group: "testGroup", listNames: "testList" };

        it("should set scope.groupReset/listNames to passed in option's object group/listNames", () => {
            scope.groupReset = "";
            scope.listNames = "";
            scope.displayResetGroupModal(options);
            expect(scope.groupReset).toBe("testGroup");
            expect(scope.listNames).toBe("testList");
        });

        it("should open resetModalInstance modal", () => {
            spyOn(uibModal, "open").and.callThrough();
            scope.displayResetGroupModal(options);
            expect(uibModal.open).toHaveBeenCalled();
        });
    });

    describe("initResetGroup", () => {
        it("should call handleGroupingReset ", () => {
            spyOn(scope, "handleGroupingReset");
            scope.initResetGroup();
            expect(scope.handleGroupingReset).toHaveBeenCalled();
        });
    });

    describe("handleGroupingReset", () => {
        const groupingPath = "grouping-path";
        const includeResultSuccess = {
            "groupPath": groupingPath + ":include",
            "resultCode": "SUCCESS"
        };
        const excludeResultSuccess = {
            "groupPath": groupingPath + ":exclude",
            "resultCode": "SUCCESS"
        };
        const resultError = {
            "status": 404
        };
        const resultErrorStatusUndef = {
            "status": "undefined"
        };

        describe("when both results are successful", () => {
            it("should call displaySuccessfulGroupResetModal", () => {
                spyOn(scope, "displaySuccessfulGroupResetModal");
                scope.handleGroupingReset(groupingPath, includeResultSuccess, excludeResultSuccess);
                expect(scope.displaySuccessfulGroupResetModal).toHaveBeenCalled();
            });
            it("should not call displayUnsuccessfulGroupResetModal", () => {
                spyOn(scope, "displayUnsuccessfulGroupResetModal");
                scope.handleGroupingReset(groupingPath, includeResultSuccess, excludeResultSuccess);
                expect(scope.displayUnsuccessfulGroupResetModal).not.toHaveBeenCalled();
            });
        });

        describe("when the Exclude group has been reset, but there was an error preventing the Include list reset.", () => {
            it("should not call displaySuccessfulGroupResetModal", () => {
                spyOn(scope, "displaySuccessfulGroupResetModal");
                scope.handleGroupingReset(groupingPath, includeResultSuccess, resultError);
                expect(scope.displaySuccessfulGroupResetModal).not.toHaveBeenCalled();
            });
            it("should call displayUnsuccessfulGroupResetModal", () => {
                spyOn(scope, "displayUnsuccessfulGroupResetModal");
                scope.handleGroupingReset(groupingPath, resultError, excludeResultSuccess);
                expect(scope.displayUnsuccessfulGroupResetModal).toHaveBeenCalled();
            });

            let message = "The Exclude list has been reset. There was an error preventing the Include list reset.";
            let title = "Reset Grouping Error";
            it(`should set the reset error modal title to \"${title}\" and message to \"${message}\" `, () => {
                spyOn(scope, "displayUnsuccessfulGroupResetModal").and.callThrough();
                scope.handleGroupingReset(groupingPath, resultError, excludeResultSuccess);
                expect(scope.currentModalBody).toBe(message);
                expect(scope.currentModalTitle).toBe(title);
            });
        });

        describe("when the Include group has been reset, but there was an error preventing the Exclude list reset.", () => {
            it("should not call displaySuccessfulGroupResetModal", () => {
                spyOn(scope, "displaySuccessfulGroupResetModal");
                scope.handleGroupingReset(groupingPath, resultError, excludeResultSuccess);
                expect(scope.displaySuccessfulGroupResetModal).not.toHaveBeenCalled();
            });
            it("should call displayUnsuccessfulGroupResetModal", () => {
                spyOn(scope, "displayUnsuccessfulGroupResetModal");
                scope.handleGroupingReset(groupingPath, includeResultSuccess, resultError);
                expect(scope.displayUnsuccessfulGroupResetModal).toHaveBeenCalled();
            });

            let message = "The Include list has been reset. There was an error preventing the Exclude list reset.";
            let title = "Reset Grouping Error";
            it(`should set the reset error modal title to \"${title}\" and message to \"${message}\" `, () => {
                spyOn(scope, "displayUnsuccessfulGroupResetModal").and.callThrough();
                scope.handleGroupingReset(groupingPath, includeResultSuccess, resultError);
                expect(scope.currentModalBody).toBe(message);
                expect(scope.currentModalTitle).toBe(title);
            });
        });

        describe("when both results return with an error code", () => {
            it("should not call displaySuccessfulGroupResetModal", () => {
                spyOn(scope, "displaySuccessfulGroupResetModal");
                scope.handleGroupingReset(groupingPath, resultError, excludeResultSuccess);
                expect(scope.displaySuccessfulGroupResetModal).not.toHaveBeenCalled();
            });
            it("should call displayUnsuccessfulGroupResetModal", () => {
                spyOn(scope, "displayUnsuccessfulGroupResetModal");
                scope.handleGroupingReset(groupingPath, resultError, resultError);
                expect(scope.displayUnsuccessfulGroupResetModal).toHaveBeenCalled();
            });

            let message = "Neither list has been reset due to an error.";
            let title = "Reset Grouping Error";
            it(`should set the reset error modal title to \"${title}\" and message to \"${message}\" `, () => {
                spyOn(scope, "displayUnsuccessfulGroupResetModal").and.callThrough();
                scope.handleGroupingReset(groupingPath, resultError, resultError);
                expect(scope.currentModalBody).toBe(message);
                expect(scope.currentModalTitle).toBe(title);
            });
        });

        describe("when both groups are reset", () => {
            let message = "Include and Exclude lists have";
            it(`should set the dynamic modal message variable (scope.group) to \"${message}\"`, () => {
                spyOn(scope, "displaySuccessfulGroupResetModal").and.callThrough();
                scope.handleGroupingReset(groupingPath, includeResultSuccess, excludeResultSuccess);
                expect(scope.group).toBe(message);
            });
        });
        describe("when only the Include group is reset", () => {
            let message = "Include list has";
            it(`should set the dynamic modal message variable (scope.group) to \"${message}\"`, () => {
                spyOn(scope, "displaySuccessfulGroupResetModal").and.callThrough();
                scope.handleGroupingReset(groupingPath, includeResultSuccess, "undefined");
                expect(scope.group).toBe(message);
            });
        });
        describe("when only the Exclude group is reset", () => {
            let message = "Exclude list has";
            it(`should set the dynamic modal message variable (scope.group) to \"${message}\"`, () => {
                spyOn(scope, "displaySuccessfulGroupResetModal").and.callThrough();
                scope.handleGroupingReset(groupingPath, "undefined", excludeResultSuccess);
                expect(scope.group).toBe(message);
            });
        });
    });

    describe("resetGroup", () => {
        it("should push uhUuid from scope.groupingInclude into scope.resetInclude", () => {
            scope.includeCheck = true;
            scope.groupingInclude = [{ uhUuid: "testId1" }, { uhUuid: "testId2" }];
            scope.resetGroup();
            expect(scope.resetResults).toEqual(scope.groupingInclude);
        });

        it("should set scope.resetResults to groupingInclude concat w/ groupingExclude if exclude & include checks are true", () => {
            scope.excludeCheck = true;
            scope.includeCheck = true;
            scope.resetGroup();
            expect(scope.resetResults).toEqual(scope.groupingInclude.concat(scope.groupingExclude));
        });

        it("should set scope.resetResults to groupingExclude if exclude is true and include is false", () => {
            scope.excludeCheck = true;
            scope.includeCheck = false;
            scope.resetGroup();
            expect(scope.resetResults).toEqual(scope.groupingExclude);
        });

        it("should set scope.resetResults to groupingInclude if exclude is false and include is true", () => {
            scope.excludeCheck = false;
            scope.includeCheck = true;
            scope.resetGroup();
            expect(scope.resetResults).toEqual(scope.groupingInclude);
        });

        it("should set scope.resetResults to [] if both exclude and include is false", () => {
            scope.excludeCheck = false;
            scope.includeCheck = false;
            scope.resetGroup();
            expect(scope.resetResults).toEqual([]);
        });

        it("should call displayResetGroupModal", () => {
            spyOn(scope, "displayResetGroupModal").and.callThrough();
            scope.resetGroup();
            expect(scope.displayResetGroupModal).toHaveBeenCalled();
        });
    });

    describe("updateIncludeCheck", () => {
        it("should set includeCheck to true if includeCheck is false", () => {
            scope.includeCheck = false;
            scope.updateIncludeCheck();
            expect(scope.includeCheck).toBeTrue();
        });

        it("should set includeCheck to false if includeCheck is true", () => {
            scope.includeCheck = true;
            scope.updateIncludeCheck();
            expect(scope.includeCheck).toBeFalse();
        });
    });

    describe("updateExcludeCheck", () => {
        it("should set excludeCheck to true if excludeCheck is false", () => {
            scope.excludeCheck = false;
            scope.updateExcludeCheck();
            expect(scope.excludeCheck).toBeTrue();
        });

        it("should set excludeCheck to false if excludeCheck is true", () => {
            scope.excludeCheck = true;
            scope.updateExcludeCheck();
            expect(scope.excludeCheck).toBeFalse();
        });
    });

    describe("displaySuccessfulGroupResetModal", () => {
        beforeEach(() => {
            scope.displaySuccessfulGroupResetModal(scope.group);
        });

        it("should close successfulGroupResetModalInstance", () => {
            spyOn(scope.successfulGroupResetModalInstance, "close").and.callThrough();
            scope.closeSuccessfulGroupResetModal();
            expect(scope.successfulGroupResetModalInstance.close).toHaveBeenCalled();
        });
    });

    describe("displayEmptyGroupModal", () => {
        it("should check that the displayEmptyGroupModal is displayed", () => {
            spyOn(uibModal, "open").and.callThrough();
            scope.displayEmptyGroupModal();
            expect(uibModal.open).toHaveBeenCalled();
        });
    });

    describe("displaySuccessfulGroupResetModal", () => {
        it("should set group to group that is passed in", () => {
            expect(scope.group).toBe("");
            scope.displaySuccessfulGroupResetModal("admin");
            expect(scope.group).toBe("admin");
        });

        it("should check that the resetNotifModalInstance is displayed", () => {
            spyOn(uibModal, "open").and.callThrough();
            scope.displaySuccessfulGroupResetModal();
            expect(uibModal.open).toHaveBeenCalled();
        });
    });

    describe("proceedResetGroup", () => {
        beforeEach(() => {
            scope.displayResetGroupModal(scope.group);
        });

        it("should close resetModalInstance", () => {
            spyOn(scope.resetModalInstance, "close").and.callThrough();
            scope.proceedResetGroup();
            expect(scope.resetModalInstance.close).toHaveBeenCalled();
        });
    });

    describe("cancelResetGroup", () => {
        beforeEach(() => {
            scope.displayResetGroupModal(scope.group);
        });

        it("should dismiss resetModalInstance", () => {
            spyOn(scope.resetModalInstance, "dismiss").and.callThrough();
            scope.cancelResetGroup();
            expect(scope.resetModalInstance.dismiss).toHaveBeenCalled();
        });
    });

    describe("closeEmptyGroupModal", () => {
        beforeEach(() => {
            scope.displayEmptyGroupModal();
        });

        it("should close emptyGroupModalInstance", () => {
            spyOn(scope.emptyGroupModalInstance, "close").and.callThrough();
            scope.closeEmptyGroupModal();
            expect(scope.emptyGroupModalInstance.close).toHaveBeenCalled();
        });
    });

    describe("returnToGroupingsList", () => {
        it("should call resetGroupingInformation", () => {
            spyOn(scope, "resetGroupingInformation").and.callThrough();
            scope.returnToGroupingsList();

            expect(scope.resetGroupingInformation).toHaveBeenCalled();
        });

        it("should reset scope.columnSort to a blank object", () => {
            scope.returnToGroupingsList();

            expect(scope.columnSort).toEqual({});
        });

        it("should go back to the groupings list view", () => {
            scope.returnToGroupingsList();

            expect(scope.showGrouping).toBe(false);
        });
    });

    describe("resetGroupingInformation", () => {
        it("should reset columnSort object", () => {
            scope.columnSort = { adminsList: { property: "name" } };
            scope.resetGroupingInformation();
            expect(scope.columnSort).toEqual({});
        });

        it("should reset syncDestArray and resetResults arrays", () => {
            scope.syncDestArray = ["test"];
            scope.resetResults = ["test"];

            scope.resetGroupingInformation();

            expect(scope.syncDestArray).toEqual([]);
            expect(scope.resetResults).toEqual([]);
        });

        it("should reset every nonpaginated list pertaining to a grouping", () => {
            scope.resetGroupingInformation();

            expect(scope.groupingMembers).toEqual([]);
            expect(scope.groupingBasis).toEqual([]);
            expect(scope.groupingInclude).toEqual([]);
            expect(scope.groupingExclude).toEqual([]);
            expect(scope.groupingOwners).toEqual([]);
        });

        it("should reset every paginated list pertaining to a grouping", () => {
            scope.resetGroupingInformation();

            expect(scope.pagedItemsMembers).toEqual([]);
            expect(scope.pagedItemsBasis).toEqual([]);
            expect(scope.pagedItemsInclude).toEqual([]);
            expect(scope.pagedItemsExclude).toEqual([]);
            expect(scope.pagedItemsOwners).toEqual([]);
        });

        it("should reset all page numbers for lists pertaining to a grouping", () => {
            scope.resetGroupingInformation();

            expect(scope.currentPageMembers).toEqual(0);
            expect(scope.currentPageBasis).toEqual(0);
            expect(scope.currentPageInclude).toEqual(0);
            expect(scope.currentPageExclude).toEqual(0);
            expect(scope.currentPageOwners).toEqual(0);
        });

        it("should reset all search filters", () => {
            scope.resetGroupingInformation();

            expect(scope.basisQuery).toEqual("");
            expect(scope.excludeQuery).toEqual("");
            expect(scope.includeQuery).toEqual("");
            expect(scope.membersQuery).toEqual("");
            expect(scope.adminsQuery).toEqual("");
            expect(scope.optInQuery).toEqual("");
            expect(scope.ownersQuery).toEqual("");
            expect(scope.subjectQuery).toEqual("");
        });
    });

    describe("displayPreferenceErrorModal", () => {
        it("should check that the preferenceErrorModalInstance is displayed", () => {
            spyOn(uibModal, "open").and.callThrough();
            scope.displayPreferenceErrorModal();
            expect(uibModal.open).toHaveBeenCalled();
        });
    });

    describe("closePreferenceError", () => {
        beforeEach(() => {
            scope.displayPreferenceErrorModal();
        });

        it("should close preferenceErrorModalInstance", () => {
            spyOn(scope.preferenceErrorModalInstance, "close").and.callThrough();
            scope.closePreferenceError();
            expect(scope.preferenceErrorModalInstance.close).toHaveBeenCalled();
        });
    });

    describe("updateAllowOptOut", () => {
        it("should call groupings service", () => {
            spyOn(gs, "updateOptOut").and.callThrough();
            scope.updateAllowOptOut();
            expect(gs.updateOptOut).toHaveBeenCalled();
        });
    });

    describe("updateAllowOptIn", () => {
        it("should call groupings service setOptIn", () => {
            spyOn(gs, "updateOptIn").and.callThrough();
            scope.updateAllowOptIn();
            expect(gs.updateOptIn).toHaveBeenCalled();
        });
    });

    describe("getSyncDestValueInArray", () => {
        let testSync;
        beforeEach(() => {
            testSync = {
                description: "Google-Group: #uh-iam-group",
                hidden: false,
                name: "testSyncDest",
                synced: false,
                tooltip: "Synchronize the grouping's membership with a corresponding GOOGLE-GROUP list, which will be created as needed."
            };
            scope.syncDestArray.push(testSync);
        });

        it("should not alter the value of syncDest", () => {
            let result = scope.getSyncDestValueInArray(testSync.name);
            expect(result).toBeFalse();
        });
    });

    describe("getEntireSyncDestInArray", () => {
        let testSyncDest, testSyncDest1, testSyncDest2;
        beforeEach(() => {
            testSyncDest = {
                description: "",
                hidden: true,
                name: "testSyncDest",
                synced: false,
                tooltip: "Synchronize the grouping's membership with a corresponding GOOGLE-GROUP list, which will be created as needed."
            };
            testSyncDest1 = {
                description: "",
                hidden: true,
                name: "testSyncDest1",
                synced: true,
                tooltip: "Synchronize the grouping's membership with a corresponding GOOGLE-GROUP list, which will be created as needed."
            };
            testSyncDest2 = {
                description: "",
                hidden: false,
                name: "testSyncDest2",
                synced: false,
                tooltip: "Synchronize the grouping's membership with a corresponding GOOGLE-GROUP list, which will be created as needed."
            };
            scope.syncDestArray.push(testSyncDest);
            scope.syncDestArray.push(testSyncDest1);
            scope.syncDestArray.push(testSyncDest2);
        });

        it("should return the entire sync dest object of the testSyncDest", () => {
            let result = scope.getEntireSyncDestInArray(testSyncDest.name);
            expect(result).toEqual(testSyncDest);
        });

        it("should return the entire sync dest object of the testSyncDest1", () => {
            let result = scope.getEntireSyncDestInArray(testSyncDest1.name);
            expect(result).toEqual(testSyncDest1);
        });

        it("should return the entire sync dest object of the testSyncDest2", () => {
            let result = scope.getEntireSyncDestInArray(testSyncDest2.name);
            expect(result).toEqual(testSyncDest2);
        });
    });

    describe("setSyncDestInArray", () => {
        let testSyncDest;
        beforeEach(() => {
            testSyncDest = {
                description: "Google-Group: #uh-iam-group",
                hidden: true,
                name: "testSyncDest",
                synced: false,
                tooltip: "Synchronize the grouping's membership with a corresponding GOOGLE-GROUP list, which will be created as needed."
            };
        });

        it("should set the given sync dest from true to false", () => {
            scope.syncDestArray.push(testSyncDest);
            scope.setSyncDestInArray(testSyncDest.name, true);
            expect(scope.syncDestArray[0].synced).toBeTrue();
        });
        it("should set the given sync dest from false to true", () => {
            scope.syncDestArray.push(testSyncDest);
            scope.setSyncDestInArray(testSyncDest.name, false);
            expect(scope.syncDestArray[0].synced).toBeFalse();
        });
    });

    describe("updateSingleSyncDest", () => {
        let testSync;
        beforeEach(() => {
            testSync = {
                description: "Google-Group: #uh-iam-group",
                hidden: true,
                name: "testSyncDest",
                synced: false,
                tooltip: "Synchronize the grouping's membership with a corresponding GOOGLE-GROUP list, which will be created as needed."
            };
        });

        it("should call the updateSyncDest", () => {
            spyOn(gs, "updateSyncDest");
            scope.syncDestArray.push(testSync);
            scope.updateSingleSyncDest(testSync.name);
            expect(gs.updateSyncDest).toHaveBeenCalled();
        });

        it("should call getSyncDestValueInArray", () => {
            spyOn(scope, "getSyncDestValueInArray").and.callThrough();
            scope.syncDestArray.push(testSync);
            scope.updateSingleSyncDest(testSync.name);
            expect(scope.getSyncDestValueInArray).toHaveBeenCalled();
        });
    });

    describe("displaySyncDestModal", () => {
        let testSyncDest;
        beforeEach(() => {
            testSyncDest = {
                description: "Google-Group: #uh-iam-group",
                hidden: true,
                name: "testSyncDest",
                synced: false,
                tooltip: "Synchronize the grouping's membership with a corresponding GOOGLE-GROUP list, which will be created as needed."
            };
        });

        it("should display syncDestInstance and set selectedSyncDest", () => {
            spyOn(scope, "setSyncDestInArray").and.callThrough();
            spyOn(uibModal, "open").and.callThrough();
            scope.syncDestArray.push(testSyncDest);
            scope.setSyncDestInArray(testSyncDest.name, true);

            scope.displaySyncDestModal(testSyncDest.name);

            expect(scope.setSyncDestInArray).toHaveBeenCalled();
            expect(uibModal.open).toHaveBeenCalled();
            expect(scope.selectedSyncDest).toEqual(scope.getEntireSyncDestInArray(testSyncDest.name));
        });
    });

    describe("getGroupingSyncDest", () => {
        let mockGroupPath;
        let mockSyncDestinations;

        beforeEach(() => {
            mockGroupPath = "test-grouping-path";
            mockSyncDestinations = [
                {
                    description: "Google-Group: #uh-iam-group",
                    hidden: false,
                    name: "google-sync",
                    synced: false,
                    tooltip: "Synchronize with Google Groups. On lists set to Send=Editor, editors are allowed to post directly to the list without moderation/approval."
                },
                {
                    description: "LISTSERV List: #uh-listserv",
                    hidden: false,
                    name: "listserv-sync",
                    synced: true,
                    tooltip: "Synchronize with LISTSERV. On lists set to Send=Editor, editors are allowed to post directly to the list without moderation/approval."
                },
                {
                    description: "Another Sync Dest",
                    hidden: false,
                    name: "other-sync",
                    synced: false,
                    tooltip: "This tooltip does not have the LISTSERV text"
                }
            ];
            spyOn(gs, "getGroupingSyncDest").and.callFake((path, onSuccess, onError) => {
                onSuccess({ syncDestinations: mockSyncDestinations });
            });
        });

        it("should populate syncDestArray and trim tooltips containing 'On lists set to Send=Editor'", (done) => {
            spyOn(scope, "initSyncStatuses").and.callThrough();
            scope.getGroupingSyncDest(mockGroupPath).then(() => {
                // Verify array population
                expect(scope.syncDestArray.length).toBe(3);
                expect(scope.syncDestArray[0].name).toBe("google-sync");
                expect(scope.syncDestArray[1].name).toBe("listserv-sync");

                // Verify tooltip trimming for items with "On lists set to Send=Editor"
                expect(scope.syncDestArray[0].tooltip).toBe("Synchronize with Google Groups.");
                expect(scope.syncDestArray[1].tooltip).toBe("Synchronize with LISTSERV.");

                // Verify tooltips without the phrase are not modified
                expect(scope.syncDestArray[2].tooltip).toBe("This tooltip does not have the LISTSERV text");

                // Verify side effects
                expect(scope.initSyncStatuses).toHaveBeenCalled();
                done();
            });
            scope.$apply();
        });

        it("should handle empty syncDestinations array", (done) => {
            gs.getGroupingSyncDest.and.callFake((path, onSuccess, onError) => {
                onSuccess({ syncDestinations: [] });
            });
            scope.getGroupingSyncDest(mockGroupPath).then(() => {
                expect(scope.syncDestArray.length).toBe(0);
                done();
            });
            scope.$apply();
        });

        it("should handle missing syncDestinations array", (done) => {
            gs.getGroupingSyncDest.and.callFake((path, onSuccess, onError) => {
                onSuccess({});
            });
            scope.getGroupingSyncDest(mockGroupPath).then(() => {
                expect(scope.syncDestArray).toEqual([]);
                done();
            });
            scope.$apply();
        });

        it("should handle null sync destinations response", (done) => {
            gs.getGroupingSyncDest.and.callFake((path, onSuccess, onError) => {
                onSuccess(null);
            });
            scope.getGroupingSyncDest(mockGroupPath).then(() => {
                expect(scope.syncDestArray).toEqual([]);
                done();
            });
            scope.$apply();
        });
    });


    describe("displayOwnerErrorModal", () => {
        it("should set loading to false", () => {
            scope.loading = true;
            scope.displayOwnerErrorModal();
            expect(scope.loading).toBeFalse();
        });

        it("should check that the OwnerErrorModalInstance is displayed", () => {
            spyOn(uibModal, "open").and.callThrough();
            scope.displayOwnerErrorModal();
            expect(uibModal.open).toHaveBeenCalled();
        });
    });

    describe("displayOwnerLimitWarningModal", () => {
       it("should set loading to false", () => {
           scope.loading = true;
           scope.displayOwnerLimitWarningModal();
           expect(scope.loading).toBeFalse();
       });

       it("should check that the displayOwnerLimitWarningModalInstance is displayed", () => {
           spyOn(uibModal, "open").and.callThrough();
           scope.displayOwnerLimitWarningModal();
           expect(uibModal.open).toHaveBeenCalled();
       })
    });

    describe("closeOwnerLimitWarningModal", () => {
        beforeEach(() => {
            scope.displayOwnerLimitWarningModal();

            it("should close modal", () => {
                spyOn(scope.OwnerLimitWarningModalInstance, "close").and.callThrough();
                scope.displayOwnerLimitWarningModal();
                expect(scope.OwnerLimitWarningModalInstance.close).toHaveBeenCalled();
            });
        });
    });

    describe("displayDirectOwnerRemoveWarningModal", () => {
        it("should set loading to false", () => {
            scope.loading = true;
            scope.displayDirectOwnerRemoveWarningModal();
            expect(scope.loading).toBeFalse();
        });

        it("should check that the displayDirectOwnerRemoveWarningModal is displayed", () => {
            spyOn(uibModal, "open").and.callThrough();
            scope.displayDirectOwnerRemoveWarningModal();
            expect(uibModal.open).toHaveBeenCalled();
        })
    });

    describe("closeDirectOwnerRemoveWarningModal", () => {
        beforeEach(() => {
            scope.displayDirectOwnerRemoveWarningModal();

            it("should close modal", () => {
                spyOn(scope.DirectOwnerRemoveWarningModalInstance, "close").and.callThrough();
                scope.displayDirectOwnerRemoveWarningModal();
                expect(scope.DirectOwnerRemoveWarningModalInstance.close).toHaveBeenCalled();
            });
        });
    });

    describe("transferMembersFromPageToCheckboxObject", () => {
        let currentPage;
        beforeEach(() => {
            currentPage = [
                {
                    firstName: "test",
                    inBasis: "No",
                    lastName: "iwa",
                    name: "test i wa",
                    uhUuid: "1111",
                    uid: "testiwa"
                },
                {
                    firstName: "test",
                    inBasis: "No",
                    lastName: "iwa",
                    name: "test i wa",
                    uhUuid: "1112",
                    uid: "testiwa"
                }
            ];
            scope.membersInCheckboxList = {
                1112: true,
                1111: true
            };
        });
        it("should make the members in the checkbox list false", () => {
            scope.transferMembersFromPageToCheckboxObject(currentPage);
            expect(scope.membersInCheckboxList).toEqual({
                1112: false,
                1111: false
            });
        });
    });

    describe("toggleSelectAllCheckbox", () => {
        beforeEach(() => {
            scope.currentPageInclude = 0;
            scope.membersInCheckboxList = {};
        });

        it("should call assignListToGroup", () => {
            spyOn(scope, "assignListToGroup").and.callThrough();
            scope.toggleSelectAllCheckbox("Include");
            expect(scope.assignListToGroup).toHaveBeenCalled();
        });

        it("should check the Select All checkbox and every checkbox on the page", () => {
            scope.pageSelected = false;
            scope.toggleSelectAllCheckbox("Include");
            expect(scope.pageSelected).toBeTrue();
            expect(scope.membersInCheckboxList).toEqual({ "00000001": true, "00000002": true, "00000003": true });
        });

        it("should uncheck the Select All checkbox and every checkbox on the page", () => {
            scope.pageSelected = true;
            scope.membersInCheckboxList = { "00000001": true, "00000002": true, "00000003": true };
            scope.toggleSelectAllCheckbox("Include");
            expect(scope.pageSelected).toBeFalse();
            expect(scope.membersInCheckboxList).toEqual({ "00000001": false, "00000002": false, "00000003": false });
        });

        it("should only change the checkboxes of the members on the current page", () => {
            scope.pageSelected = false;
            scope.membersInCheckboxList = { "00000009": true };
            scope.toggleSelectAllCheckbox("Include");
            expect(scope.membersInCheckboxList["00000009"]).toBeTrue();
        });

        it("should change paginationPageChange from true to false", () => {
            scope.paginationPageChange = true;
            scope.toggleSelectAllCheckbox("Include");
            expect(scope.paginationPageChange).toBeFalse();
        });
    });

    describe("toggleSingleCheckbox", () => {
        let testUser;
        beforeEach(() => {
            scope.currentPageInclude = 0;
            scope.membersInCheckboxList = {};
            testUser = scope.pagedItemsInclude[0][0];
        });

        it("should check the Select All checkbox when the last unchecked member on the page is checked", () => {
            scope.membersInCheckboxList = { "00000001": false, "00000002": true, "00000003": true };
            scope.pageSelected = false;
            scope.toggleSingleCheckbox("Include", testUser);
            expect(scope.pageSelected).toBeTrue();
        });

        it("should uncheck the Select All checkbox when a member on a fully checked page is unchecked", () => {
            scope.membersInCheckboxList = { "00000001": true, "00000002": true, "00000003": true };
            scope.pageSelected = true;
            scope.toggleSingleCheckbox("Include", testUser);
            expect(scope.pageSelected).toBeFalse();
        });

        it("should not check the Select All checkbox when the other members on the page have no checkbox yet", () => {
            scope.pageSelected = false;
            scope.toggleSingleCheckbox("Include", testUser);
            expect(scope.membersInCheckboxList[testUser.uhUuid]).toBeTrue();
            expect(scope.pageSelected).toBeFalse();
        });

        it("should call assignListToGroup", () => {
            spyOn(scope, "assignListToGroup").and.callThrough();
            scope.toggleSingleCheckbox("Include", testUser);
            expect(scope.assignListToGroup).toHaveBeenCalled();
        });

        it("should check the member's checkbox", () => {
            scope.membersInCheckboxList[testUser.uhUuid] = false;
            scope.toggleSingleCheckbox("Include", testUser);
            expect(scope.membersInCheckboxList[testUser.uhUuid]).toBeTrue();
        });

        it("should uncheck the member's checkbox", () => {
            scope.membersInCheckboxList[testUser.uhUuid] = true;
            scope.toggleSingleCheckbox("Include", testUser);
            expect(scope.membersInCheckboxList[testUser.uhUuid]).toBeFalse();
        });

        it("should change paginationPageChange from true to false", () => {
            scope.paginationPageChange = true;
            scope.toggleSingleCheckbox("Include", testUser);
            expect(scope.paginationPageChange).toBeFalse();
        });
    });

    describe("assignListToGroup", () => {
        it("should set list with exclude values", () => {
            scope.groupingMembers = {
                allMembers: scope.groupingInclude,
                membersOnPage: scope.pagedItemsInclude[scope.currentPageInclude]
            };

            scope.assignListToGroup("Exclude");
            expect(scope.groupingMembers.allMembers).toEqual(scope.groupingExclude);
            expect(scope.groupingMembers.membersOnPage).toEqual(scope.pagedItemsExclude[scope.currentPageExclude]);
        });

        it("should set list with include values", () => {
            scope.groupingMembers = {
                allItems: scope.groupingExclude,
                pageItems: scope.pagedItemsExclude[scope.currentPageExclude]
            };
            scope.assignListToGroup("Include");
            expect(scope.groupingMembers.allMembers).toEqual(scope.groupingInclude);
            expect(scope.groupingMembers.membersOnPage).toEqual(scope.pagedItemsInclude[scope.currentPageInclude]);
        });
    });

    describe("newPage", () => {
        it("should call assignListToGroup", () => {
            spyOn(scope, "assignListToGroup").and.callThrough();
            scope.newPage("Include");
            expect(scope.assignListToGroup).toHaveBeenCalled();
        });

        it("should check the Select All checkbox", () => {
            scope.membersInCheckboxList = {
                "00000001": true,
                "00000002": true,
                "00000003": true,
            };
            scope.pageSelected = false;
            scope.newPage("Include");
            expect(scope.pageSelected).toBeTrue();
        });

        it("should uncheck the Select All checkbox", () => {
            scope.membersInCheckboxList = {
                "00000001": true,
                "00000002": true,
                "00000003": false,
            };
            scope.pageSelected = true;
            scope.newPage("Include");
            expect(scope.pageSelected).toBeFalse();
        });

        it("should uncheck the Select All checkbox when a member on the page has no checkbox yet", () => {
            scope.membersInCheckboxList = {
                "00000001": true,
                "00000002": true,
            };
            scope.pageSelected = true;
            scope.newPage("Include");
            expect(scope.pageSelected).toBeFalse();
        });

        it("should uncheck the Select All checkbox when the list is empty", () => {
            scope.groupingInclude = [];
            scope.pagedItemsInclude = scope.groupToPages(scope.groupingInclude);
            scope.currentPageInclude = 0;
            scope.pageSelected = true;
            scope.newPage("Include");
            expect(scope.pageSelected).toBeFalse();
        });
    });

    describe("checkMainSelectAllCheckbox", () => {
        let testGroupingMembers;
        beforeEach(() => {
            scope.membersInCheckboxList = { "00000001": true, "00000002": true, "00000003": true };
            testGroupingMembers = {
                allMembers: scope.groupingInclude,
                membersOnPage: scope.pagedItemsInclude[0]
            };
        });

        it("should return false when the page has no members", () => {
            testGroupingMembers.membersOnPage = [];
            expect(scope.checkMainSelectAllCheckbox(testGroupingMembers)).toBeFalse();
        });

        it("should return false when there is no page", () => {
            testGroupingMembers.membersOnPage = undefined;
            expect(scope.checkMainSelectAllCheckbox(testGroupingMembers)).toBeFalse();
        });

        it("should return false if any checkbox on the page is unchecked", () => {
            scope.membersInCheckboxList["00000003"] = false;
            expect(scope.checkMainSelectAllCheckbox(testGroupingMembers)).toBeFalse();
        });

        it("should return false if a member on the page has no checkbox yet", () => {
            delete scope.membersInCheckboxList["00000003"];
            expect(scope.checkMainSelectAllCheckbox(testGroupingMembers)).toBeFalse();
        });

        it("should return true if every checkbox on the page is checked", () => {
            expect(scope.checkMainSelectAllCheckbox(testGroupingMembers)).toBeTrue();
        });

        it("should ignore the checkboxes of members on other pages", () => {
            scope.membersInCheckboxList["00000009"] = false;
            expect(scope.checkMainSelectAllCheckbox(testGroupingMembers)).toBeTrue();
        });
    });

    describe("Select All checkbox after removing members", () => {
        let closeDynamicModal;
        const allUnchecked = { "00000001": false, "00000002": false, "00000003": false };

        beforeEach(() => {
            scope.currentPageInclude = 0;
            scope.currentPageExclude = 0;
            scope.pagedItemsExclude = scope.groupToPages(scope.groupingExclude);
            scope.membersInCheckboxList = {};
            scope.manageMembers = "";
            scope.multiRemoveResults = [];
            scope.isOwnerGrouping = false;
            // Confirm the remove modal as soon as it opens
            spyOn(uibModal, "open").and.returnValue({ result: { then: (onConfirm) => onConfirm() } });
            spyOn(scope, "displayDynamicModal").and.callFake(() => {
                scope.dynamicModal = { result: { finally: (onClose) => closeDynamicModal = onClose } };
            });
            spyOn(scope, "getGroupingInformation");
        });

        const succeed = (path, members, onSuccess) => onSuccess();

        it("should uncheck the Select All checkbox and every checkbox once a page of Include members is removed", () => {
            spyOn(gs, "removeIncludeMembers").and.callFake(succeed);
            scope.toggleSelectAllCheckbox("Include");
            expect(scope.pageSelected).toBeTrue();

            scope.removeMembers("Include");
            expect(gs.removeIncludeMembers).toHaveBeenCalledWith(scope.selectedGrouping.path,
                ["00000001", "00000002", "00000003"], jasmine.any(Function), jasmine.any(Function));
            expect(scope.pageSelected).toBeFalse();
            expect(scope.membersInCheckboxList).toEqual(allUnchecked);
        });

        it("should uncheck the Select All checkbox and every checkbox once a page of Exclude members is removed", () => {
            spyOn(gs, "removeExcludeMembers").and.callFake(succeed);
            scope.toggleSelectAllCheckbox("Exclude");
            expect(scope.pageSelected).toBeTrue();

            scope.removeMembers("Exclude");
            expect(gs.removeExcludeMembers).toHaveBeenCalled();
            expect(scope.pageSelected).toBeFalse();
            expect(_.every(scope.membersInCheckboxList, (checked) => checked === false)).toBeTrue();
        });

        it("should show the members unchecked when they are added back after the grouping reloads", () => {
            spyOn(gs, "removeIncludeMembers").and.callFake(succeed);
            scope.toggleSelectAllCheckbox("Include");
            scope.removeMembers("Include");

            closeDynamicModal();
            expect(scope.getGroupingInformation).toHaveBeenCalled();
            // The same members are imported again and the page is shown
            scope.newPage("Include");
            expect(scope.pageSelected).toBeFalse();
            expect(scope.membersInCheckboxList).toEqual(allUnchecked);
        });

        it("should uncheck the Select All checkbox once a checked member is removed by itself", () => {
            spyOn(gs, "removeIncludeMembers").and.callFake(succeed);
            scope.toggleSelectAllCheckbox("Include");

            scope.displayRemoveModal({ membersToRemove: ["00000001"], listName: "Include" });
            expect(gs.removeIncludeMembers).toHaveBeenCalled();
            expect(scope.pageSelected).toBeFalse();
            expect(scope.membersInCheckboxList).toEqual(allUnchecked);
        });

        it("should name the removed owner-grouping in the confirmation before the fields are reset", () => {
            spyOn(gs, "removeOwnerGroupings").and.callFake(succeed);
            scope.groupingOwners = [
                { name: "iamtst01", uid: "iamtst01", uhUuid: "iamtst01" },
                { name: "testOwnerGrouping", ownerGroupingPath: "test-owner-path" }
            ];

            scope.removeOwnerGroupingWithTrashcan("test-owner-path", "testOwnerGrouping");
            expect(gs.removeOwnerGroupings).toHaveBeenCalled();
            expect(scope.displayDynamicModal).toHaveBeenCalledWith(
                "Remove Owner-Grouping",
                "testOwnerGrouping has been successfully removed from the owners list."
            );
            expect(scope.groupingName).toEqual("");
        });

        it("should keep the selection when the remove fails, so it can be tried again", () => {
            spyOn(gs, "removeIncludeMembers").and.callFake((path, members, onSuccess, onError) => onError({ status: 500 }));
            spyOn(scope, "displayApiErrorModal");
            scope.toggleSelectAllCheckbox("Include");

            scope.removeMembers("Include");
            expect(scope.displayApiErrorModal).toHaveBeenCalled();
            expect(scope.pageSelected).toBeTrue();
            expect(scope.membersInCheckboxList).toEqual({ "00000001": true, "00000002": true, "00000003": true });
        });
    });

    describe("extractSelectedUsersFromCheckboxes", () => {
        let obj = {};
        let str = "test";
        let expectedResult = "";
        for (let i = 0; i < 10; i++) {
            let ident = str + i.toString();
            let val = Boolean(i % 2);
            obj[`${ident}`] = val;
            if (val) {
                expectedResult += ident + ",";
            }
        }
        expectedResult = expectedResult.slice(0, -1);

        it("should create a comma separated string of all object identifiers set to true", () => {
            expect(scope.extractSelectedUsersFromCheckboxes(obj)).toEqual(expectedResult);
        });
        it("should return an empty string if object contains anything but boolean values", () => {
            expect(scope.extractSelectedUsersFromCheckboxes({ test1: "test1", test2: true, test3: false })).toEqual("");
        });
    });

    describe("resetFields", () => {
        it("should reset membersInCheckboxList array", () => {
            scope.membersInCheckboxList = {
                1111111: true,
                2222222: true,
                3333333: true
            };
            scope.resetFields();
            const expected = {
                1111111: false,
                2222222: false,
                3333333: false
            };
            expect(scope.membersInCheckboxList).toEqual(expected);
        });

        it("should set PageSelected to false", () => {
            scope.pageSelected = true;
            scope.resetFields();
            expect(scope.pageSelected).toBeFalse();
        });

        it("should set waitingForImportResponse to false", () => {
            scope.waitingForImportResponse = true;
            scope.resetFields();
            expect(scope.waitingForImportResponse).toBeFalse();
        });

        it("should set errorDismissed to true", () => {
            scope.errorDismissed = false;
            scope.resetFields();
            expect(scope.errorDismissed).toBeTrue();
        });
    });

    describe("exportGroupToCsv", () => {
        it("should call $scope.convertListToCsv with the table passed in", () => {
            spyOn(scope, "convertListToCsv");

            scope.exportGroupToCsv(scope.groupingMembers, "members");
            expect(scope.convertListToCsv).toHaveBeenCalledWith(scope.groupingMembers);

            scope.exportGroupToCsv(scope.groupingBasis, "basis");
            expect(scope.convertListToCsv).toHaveBeenCalledWith(scope.groupingBasis);

            scope.exportGroupToCsv(scope.groupingInclude, "include");
            expect(scope.convertListToCsv).toHaveBeenCalledWith(scope.groupingInclude);

            scope.exportGroupToCsv(scope.groupingExclude, "exclude");
            expect(scope.convertListToCsv).toHaveBeenCalledWith(scope.groupingExclude);
        });

        it("should call $scope.displayApiErrorModal", () => {
            spyOn(scope, "convertListToCsv").and.returnValue(null);
            spyOn(scope, "displayApiErrorModal");
            scope.exportGroupToCsv(scope.groupingMembers, "members");
            expect(scope.displayApiErrorModal).toHaveBeenCalled();
        });

        it("should download the CSV", () => {
            const mockElement = document.createElement("a");
            spyOn(document, "createElement").and.returnValue(mockElement);
            spyOn(mockElement, "click");

            scope.exportGroupToCsv(scope.groupingMembers, "members");

            expect(mockElement.href).toBe("data:text/csv;charset=utf-8,Last,First,Username,UH%20Number,Email%0D%0AOne,User,user1,00000001,user1@hawaii.edu%0D%0ATwo,User,user2,00000002,user2@hawaii.edu%0D%0AThree,User,user3,00000003,user3@hawaii.edu%0D%0ASeven,User,user7,00000007,user7@hawaii.edu%0D%0A");
            expect(mockElement.download).toBe("grouping1:members_list.csv");
        });
    });

    describe("convertListToCsv", () => {
        describe("user exports a list with members", () => {
            it("should start with the correct column headers", () => {
                const csv = scope.convertListToCsv(scope.groupingExclude);

                expect(csv.indexOf("Last,First,Username,UH Number,Email\r\n")).toEqual(0);
            });

            it("should contain the information of every member in the list", () => {
                const csv = scope.convertListToCsv(scope.groupingExclude);

                expect(csv).toContain("Four,User,user4,00000004,user4@hawaii.edu");
                expect(csv).toContain("Five,User,user5,00000005,user5@hawaii.edu");
                expect(csv).toContain("Nine,User,,00000009,\r\n");
            });
        });
    });

    describe("isGroupingEmpty", () => {
        it("should return false if there are members in a grouping", () => {
            expect(scope.isGroupingEmpty()).toBeFalse();
        });

        it("should return true if there are no members in a grouping", () => {
            scope.groupingMembers = [];
            scope.groupingInclude = [];
            scope.groupingExclude = [];
            scope.groupingBasis = [];

            expect(scope.isGroupingEmpty()).toBeTrue();
        });
    });

    describe("disableResetCheckboxes", () => {
        it("should set includeCheck to false and includeDisable to true when there are no members in the include group", () => {
            scope.groupingInclude = [];
            scope.disableResetCheckboxes();
            expect(scope.includeCheck).toBeFalse();
            expect(scope.includeDisable).toBeTrue();
        });

        it("should set excludeCheck to false and excludeDisable to true when there are no members in the exclude group", () => {
            scope.groupingExclude = [];
            scope.disableResetCheckboxes();
            expect(scope.excludeCheck).toBeFalse();
            expect(scope.excludeDisable).toBeTrue();
        });

    });

    describe("retire grouping", () => {
        let modal;

        beforeEach(() => {
            modal = {
                close: jasmine.createSpy("close"),
                dismiss: jasmine.createSpy("dismiss"),
                result: {
                    finally: jasmine.createSpy("finally")
                }
            };
            scope.selectedGrouping = { path: "hawaii.edu:custom:test:grouping", name: "grouping" };
        });

        it("opens the retirement confirmation modal", () => {
            spyOn(uibModal, "open").and.returnValue(modal);

            scope.retireGrouping();

            expect(uibModal.open).toHaveBeenCalledWith({
                templateUrl: "modal/retireGroupingModal",
                scope,
                backdrop: "static"
            });
        });

        it("shows who the retirement emails were sent to", () => {
            spyOn(uibModal, "open").and.returnValue(modal);
            const result = {
                resultCode: "SUCCESS",
                resultMessage: "Retirement request emails were sent.",
                ownerRecipients: ["owner-one@hawaii.edu", "owner-two@hawaii.edu"]
            };

            scope.displayRetirementResultModal(result);

            expect(scope.retirementResult.title).toBe("Retirement Emails Sent");
            expect(scope.retirementResult.message).toBe(result.resultMessage);
            expect(scope.retirementResult.ownerRecipients).toEqual(result.ownerRecipients);
            expect(uibModal.open).toHaveBeenCalledWith({
                templateUrl: "modal/retireGroupingResultModal",
                scope,
                backdrop: "static"
            });
        });

        it("passes the API result to the retirement result modal", () => {
            scope.retireGroupingModalInstance = modal;
            const result = {
                resultCode: "SUCCESS",
                resultMessage: "Retirement request emails were sent.",
                ownerRecipients: ["owner@hawaii.edu"]
            };
            spyOn(gs, "requestGroupingRetirement").and.callFake((path, onSuccess) => onSuccess(result));
            spyOn(scope, "displayRetirementResultModal");

            scope.proceedRetireGroupingModal();

            expect(gs.requestGroupingRetirement).toHaveBeenCalled();
            expect(scope.displayRetirementResultModal).toHaveBeenCalledWith(result);
            expect(scope.loading).toBeFalse();
        });

        it("shows a warning when IAM received the request but owner notification failed", () => {
            scope.retireGroupingModalInstance = modal;
            const result = {
                resultCode: "PARTIAL_SUCCESS",
                resultMessage: "Your retirement request was sent to IAM, but we couldn't notify " +
                    "the grouping owners. Do not submit another retirement request.",
                ownerRecipients: ["owner@hawaii.edu"]
            };
            spyOn(gs, "requestGroupingRetirement").and.callFake((path, onSuccess) => onSuccess(result));
            spyOn(scope, "displayDynamicModal");
            spyOn(scope, "displayRetirementResultModal");

            scope.proceedRetireGroupingModal();

            expect(gs.requestGroupingRetirement).toHaveBeenCalledTimes(1);
            expect(scope.displayDynamicModal).toHaveBeenCalledWith(
                "Request Sent - Owner Notification Failed", result.resultMessage);
            expect(scope.displayRetirementResultModal).not.toHaveBeenCalled();
            expect(scope.loading).toBeFalse();
        });

        it("shows an error when an email could not be sent", () => {
            scope.retireGroupingModalInstance = modal;
            const result = {
                resultCode: "FAILURE",
                resultMessage: "Failed to send retirement request emails.",
                ownerRecipients: ["owner@hawaii.edu"]
            };
            spyOn(gs, "requestGroupingRetirement").and.callFake((path, onSuccess) => onSuccess(result));
            spyOn(scope, "displayDynamicModal");

            scope.proceedRetireGroupingModal();

            expect(scope.displayDynamicModal).toHaveBeenCalledWith("Error", result.resultMessage);
            expect(scope.loading).toBeFalse();
        });

        it("shows an error when the retirement request itself fails", () => {
            scope.retireGroupingModalInstance = modal;
            spyOn(gs, "requestGroupingRetirement").and.callFake((path, onSuccess, onError) => onError({ status: 500 }));
            spyOn(scope, "displayDynamicModal");

            scope.proceedRetireGroupingModal();

            expect(scope.displayDynamicModal).toHaveBeenCalledWith(
                "Error", "Failed to send retire grouping request: 500");
            expect(scope.loading).toBeFalse();
        });
    });

});

describe("SyncDestModalController", () => {
    beforeEach(module("UHGroupingsApp"));
    beforeEach(module("ngMockE2E"));
    beforeEach(module(($provide) => {
        $provide.value("isSingular", false);
    }));

    let scope;
    let controller;
    let uibModalInstance;

    beforeEach(inject(($rootScope, $controller, Message) => {
        scope = $rootScope.$new(true);
        scope.resetSyncStatuses = jasmine.createSpy("resetSyncStatuses");
        uibModalInstance = jasmine.createSpyObj("syncDestInstance", ["dismiss", "close"]);
        controller = $controller("SyncDestModalController", {
            $scope: scope,
            $uibModalInstance: uibModalInstance,
            isSynced: true,
            syncDestDescription: "Sync dest description",
            Message: Message,
        });
    }));

    describe("SyncDestModal", () => {
        it("should close syncDestInstance", () => {
            scope.closeSyncDestModal();
            expect(uibModalInstance.dismiss).toHaveBeenCalled();
        });

        it("should proceed syncDestModal", () => {
            scope.proceedSyncDestModal();
            expect(uibModalInstance.close).toHaveBeenCalled();
        });

        it("should set the sync dest description", () => {
            expect(scope.syncDestDescription).toBe("Sync dest description");
        });

        it("should set the confirmation based on sync state", () => {
            expect(scope.syncDestConfirmationMessage).toContain("enable");
        });
    })
});
