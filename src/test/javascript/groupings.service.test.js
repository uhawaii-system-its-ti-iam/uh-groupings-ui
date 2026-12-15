/* global inject */

describe("GroupingsService", () => {

    beforeEach(module("UHGroupingsApp"));
    beforeEach(module("ngMockE2E"));

    let gs;
    let dp;
    let groupingPath;
    let onSuccess;
    let onError;
    let httpBackend;
    let BASE_URL;

    beforeEach(inject((groupingsService, dataProvider, _BASE_URL_, _$httpBackend_) => {
        gs = groupingsService;
        dp = dataProvider;
        BASE_URL = _BASE_URL_;
        httpBackend = _$httpBackend_;
        groupingPath = "grouping:path";
        onSuccess = () => {
        };
        onError = () => {
        };
    }));

    it("should define groupingsService", () => {
        expect(gs).toBeDefined();
    });

    describe("hello", () => {
        it("should call dataProvider.loadData", () => {
            spyOn(dp, "loadData");
            gs.hello();
            expect(dp.loadData).toHaveBeenCalled();
        });
    });

    describe("getAnnouncements", () => {
        it("should call dataProvider.loadData", () => {
            spyOn(dp, "loadData");
            gs.getAnnouncements(onSuccess, onError);
            expect(dp.loadData).toHaveBeenCalled();
        });
        it("should use the correct path", () => {
            gs.getAnnouncements(onSuccess, onError);
            httpBackend.expectGET("announcements").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("getGrouping", () => {
        let pageNumber;
        let pageSize;
        let sortBy;
        let isAscending;

        beforeEach(() => {
            pageNumber = 0;
            pageSize = 1;
            sortBy = "name";
            isAscending = true;
        });

        it("should call dataProvider.loadDataWithBodyRetry", () => {
            spyOn(dp, "loadDataWithBodyRetry");
            gs.getGrouping(groupingPath, pageNumber, pageSize, sortBy, isAscending, onSuccess, onError);
            expect(dp.loadDataWithBodyRetry).toHaveBeenCalled();
        });

        it("should call encodeParameterizedQueryString()", () => {
            spyOn(gs, "encodeParameterizedQueryString");
            gs.getGrouping(groupingPath, pageNumber, pageSize, sortBy, isAscending, onSuccess, onError);
            expect(gs.encodeParameterizedQueryString).toHaveBeenCalled();
        });

        it("should send pageNumber and pageSize in the query string", () => {
            gs.getGrouping(groupingPath, pageNumber, pageSize, sortBy, isAscending, onSuccess, onError);
            httpBackend.expectPOST(BASE_URL + "groupings/group?"
                + "pageNumber=" + pageNumber
                + "&pageSize=" + pageSize
                + "&sortBy=" + sortBy
                + "&isAscending=" + isAscending).respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("getGroupingDescription", () => {
        it("should call dataProvider.loadData", () => {
            spyOn(dp, "loadData");
            gs.getGroupingDescription(groupingPath, onSuccess, onError);
            expect(dp.loadData).toHaveBeenCalled();
        });

        it("should use the correct path", () => {
            gs.getGroupingDescription(groupingPath, onSuccess, onError);
            httpBackend.expectGET(BASE_URL + "groupings/" + groupingPath + "/description").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("getGroupingSyncDest", () => {
        it("should call dataProvider.loadData", () => {
            spyOn(dp, "loadData");
            gs.getGroupingSyncDest(groupingPath, onSuccess, onError);
            expect(dp.loadData).toHaveBeenCalled();
        });

        it("should use the correct path", () => {
            gs.getGroupingSyncDest(groupingPath, onSuccess, onError);
            httpBackend.expectGET(BASE_URL + "groupings/" + groupingPath + "/groupings-sync-destinations").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("getGroupingOptAttributes", () => {
        it("should call dataProvider.loadData", () => {
            spyOn(dp, "loadData");
            gs.getGroupingOptAttributes(groupingPath, onSuccess, onError);
            expect(dp.loadData).toHaveBeenCalled();
        });

        it("should use the correct path", () => {
            gs.getGroupingOptAttributes(groupingPath, onSuccess, onError);
            httpBackend.expectGET(BASE_URL + "groupings/" + groupingPath + "/opt-attributes").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("updateDescription", () => {
        let description;
        beforeAll(() => {
            description = "description";
        });

        it("should call dataProvider.updateDataWithBody", () => {
            spyOn(dp, "updateDataWithBody");
            gs.updateDescription(description, groupingPath, onSuccess, onError);
            expect(dp.updateDataWithBody).toHaveBeenCalled();
        });

        it("should use the correct path", () => {
            gs.updateDescription(description, groupingPath, onSuccess, onError);
            httpBackend.expectPUT(BASE_URL + "groupings/" + groupingPath + "/description").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("getGroupingAdmins", () => {

        it("should call dataProvider.loadData", () => {
            spyOn(dp, "loadData");
            gs.getGroupingAdmins(onSuccess, onError);
            expect(dp.loadData).toHaveBeenCalled();
        });

        it("should use the correct path", () => {
            gs.getGroupingAdmins(onSuccess, onError);
            httpBackend.expectGET(BASE_URL + "groupings/admins").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("getAllGroupings", () => {

        it("should call dataProvider.loadData", () => {
            spyOn(dp, "loadData");
            gs.getAllGroupings(2, 20, "test", onSuccess, onError);
            expect(dp.loadData).toHaveBeenCalled();
        });

        it("should use the correct path", () => {
            gs.getAllGroupings(2, 20, "test", onSuccess, onError);
            httpBackend.expectGET(BASE_URL + "groupings?pageNumber=2&pageSize=20&search=test").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("addIncludeMembers", () => {
        let usersToAdd = [];
        let modal;

        it("should call dataProvider.updateDataWithBodyAndTimeoutModal", () => {
            spyOn(dp, "updateDataWithBodyAndTimeoutModal");
            gs.addIncludeMembers(usersToAdd, groupingPath, onSuccess, onError);
            expect(dp.updateDataWithBodyAndTimeoutModal).toHaveBeenCalled();
        });

        it("should use the correct path", () => {
            gs.addIncludeMembers(usersToAdd, groupingPath, onSuccess, onError, modal);
            httpBackend.expectPUT(BASE_URL + groupingPath + "/addIncludeMembers").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("addIncludeMembersAsync", () => {
        let usersToAdd = [];
        let modal;
        it("should call dataProvider.updateDataWithBodyAndTimeoutModalAsync", () => {
            spyOn(dp, "updateDataWithBodyAndTimeoutModalAsync");
            gs.addIncludeMembersAsync(usersToAdd, groupingPath, onSuccess, onError, modal);
            expect(dp.updateDataWithBodyAndTimeoutModalAsync).toHaveBeenCalled();
        });

        it("should use the correct path", () => {
            gs.addIncludeMembersAsync(usersToAdd, groupingPath, onSuccess, onError, modal);
            httpBackend.expectPUT(BASE_URL + groupingPath + "/addIncludeMembersAsync").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });

        it("should first poll after about the time a small add takes", () => {
            spyOn(dp, "updateDataWithBodyAndTimeoutModalAsync");
            gs.addIncludeMembersAsync(new Array(100).fill("member"), groupingPath, onSuccess, onError, modal);
            expect(dp.updateDataWithBodyAndTimeoutModalAsync.calls.argsFor(0)[2]).toEqual(Math.pow(100, 1.6));
        });

        it("should first poll after at most 5 seconds for a large add", () => {
            spyOn(dp, "updateDataWithBodyAndTimeoutModalAsync");
            gs.addIncludeMembersAsync(new Array(10000).fill("member"), groupingPath, onSuccess, onError, modal);
            expect(dp.updateDataWithBodyAndTimeoutModalAsync.calls.argsFor(0)[2]).toEqual(5000);
        });

        it("should pass on the callback for the add's progress", () => {
            const onProgress = jasmine.createSpy("onProgress");
            spyOn(dp, "updateDataWithBodyAndTimeoutModalAsync");
            gs.addIncludeMembersAsync(usersToAdd, groupingPath, onSuccess, onError, modal, onProgress);
            expect(dp.updateDataWithBodyAndTimeoutModalAsync.calls.argsFor(0)[6]).toBe(onProgress);
        });
    });

    describe("addExcludeMembers", () => {
        let usersToAdd;
        let modal;

        it("should call dataProvider.updateDataWithBodyAndTimeoutModal", () => {
            spyOn(dp, "updateDataWithBodyAndTimeoutModal");
            gs.addExcludeMembers(usersToAdd, groupingPath, onSuccess, onError, modal);
            expect(dp.updateDataWithBodyAndTimeoutModal).toHaveBeenCalled();
        });
        it("should use the correct path", () => {
            gs.addExcludeMembers(usersToAdd, groupingPath, onSuccess, onError, modal);
            httpBackend.expectPUT(BASE_URL + groupingPath + "/addExcludeMembers").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("addExcludeMembersAsync", () => {
        let usersToAdd = [];
        let modal;
        it("should call dataProvider.updateDataWithBodyAndTimeoutModalAsync", () => {
            spyOn(dp, "updateDataWithBodyAndTimeoutModalAsync");
            gs.addExcludeMembersAsync(usersToAdd, groupingPath, onSuccess, onError, modal);
            expect(dp.updateDataWithBodyAndTimeoutModalAsync).toHaveBeenCalled();
        });
        it("should use the correct path", () => {
            gs.addExcludeMembersAsync(usersToAdd, groupingPath, onSuccess, onError, modal);
            httpBackend.expectPUT(BASE_URL + groupingPath + "/addExcludeMembersAsync").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });

        it("should first poll after about the time a small add takes", () => {
            spyOn(dp, "updateDataWithBodyAndTimeoutModalAsync");
            gs.addExcludeMembersAsync(new Array(100).fill("member"), groupingPath, onSuccess, onError, modal);
            expect(dp.updateDataWithBodyAndTimeoutModalAsync.calls.argsFor(0)[2]).toEqual(Math.pow(100, 1.6));
        });

        it("should first poll after at most 5 seconds for a large add", () => {
            spyOn(dp, "updateDataWithBodyAndTimeoutModalAsync");
            gs.addExcludeMembersAsync(new Array(10000).fill("member"), groupingPath, onSuccess, onError, modal);
            expect(dp.updateDataWithBodyAndTimeoutModalAsync.calls.argsFor(0)[2]).toEqual(5000);
        });

        it("should pass on the callback for the add's progress", () => {
            const onProgress = jasmine.createSpy("onProgress");
            spyOn(dp, "updateDataWithBodyAndTimeoutModalAsync");
            gs.addExcludeMembersAsync(usersToAdd, groupingPath, onSuccess, onError, modal, onProgress);
            expect(dp.updateDataWithBodyAndTimeoutModalAsync.calls.argsFor(0)[6]).toBe(onProgress);
        });
    });

    describe("assignOwnership", () => {
        let newOwner;
        it("should call dataProvider.updateData", () => {
            spyOn(dp, "updateData");
            gs.addOwnerships(groupingPath, newOwner, onSuccess, onError);
            expect(dp.updateData).toHaveBeenCalled();
        });
        it("should use the correct path", () => {
            gs.addOwnerships(groupingPath, newOwner, onSuccess, onError);
            httpBackend.expectPOST(BASE_URL + groupingPath + "/" + newOwner + "/addOwnerships").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("addOwnerGroupings", () => {
        let newOwnerGrouping;
        it("should call dataProvider.updateData", () => {
            spyOn(dp, "updateData");
            gs.addOwnerGroupings(groupingPath, newOwnerGrouping, onSuccess, onError);
            expect(dp.updateData).toHaveBeenCalled();
        });
        it("should use the correct path", () => {
            gs.addOwnerGroupings(groupingPath, newOwnerGrouping, onSuccess, onError);
            httpBackend.expectPOST(BASE_URL + groupingPath + "/" + newOwnerGrouping + "/addOwnerGroupings").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("addAdmin", () => {
        let adminToAdd;
        it("should call dataProvider.updateData", () => {
            spyOn(dp, "updateData");
            gs.addAdmin(adminToAdd, onSuccess, onError);
            expect(dp.updateData).toHaveBeenCalled();
        });
        it("should use the correct path", () => {
            gs.addAdmin(adminToAdd, onSuccess, onError);
            httpBackend.expectPOST(BASE_URL + adminToAdd + "/addAdmin").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("removeFromGroups", () => {
        let groups;
        let member = "";
        it("should call dataProvider.updateData", () => {
            spyOn(dp, "updateData");
            gs.removeFromGroups(groups, member, onSuccess, onError);
            expect(dp.updateData).toHaveBeenCalled();
        });
        it("should use the correct path", () => {
            gs.removeFromGroups(groups, member, onSuccess, onError);
            httpBackend.expectPOST(BASE_URL + groups + "/" + member + "/removeFromGroups").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("removeIncludeMembers", () => {
        let members;
        it("should call dataProvider.updateDataWithBody", () => {
            spyOn(dp, "updateDataWithBody");
            gs.removeIncludeMembers(groupingPath, members, onSuccess, onError);
            expect(dp.updateDataWithBody).toHaveBeenCalled();
        });
        it("should use the correct path", () => {
            gs.removeIncludeMembers(groupingPath, members, onSuccess, onError);
            httpBackend.expectPUT(BASE_URL + groupingPath + "/removeIncludeMembers").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("removeExcludeMembers", () => {
        let members;
        it("should call dataProvider.updateDataWithBody", () => {
            spyOn(dp, "updateDataWithBody");
            gs.removeExcludeMembers(groupingPath, members, onSuccess, onError);
            expect(dp.updateDataWithBody).toHaveBeenCalled();
        });
        it("should use the correct path", () => {
            gs.removeExcludeMembers(groupingPath, members, onSuccess, onError);
            httpBackend.expectPUT(BASE_URL + groupingPath + "/removeExcludeMembers").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("removeOwner", () => {
        let ownerToRemove;
        it("should call dataProvider.updateData", () => {
            spyOn(dp, "updateData");
            gs.removeOwnerships(groupingPath, ownerToRemove, onSuccess, onError);
            expect(dp.updateData).toHaveBeenCalled();
        });
        it("should use the correct path", () => {
            gs.removeOwnerships(groupingPath, ownerToRemove, onSuccess, onError);
            httpBackend.expectPOST(BASE_URL + groupingPath + "/" + ownerToRemove + "/removeOwnerships").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("removeOwnerGroupings", () => {
        let ownerGroupingToRemove;
        it("should call dataProvider.updateData", () => {
            spyOn(dp, "updateData");
            gs.removeOwnerGroupings(groupingPath, ownerGroupingToRemove, onSuccess, onError);
            expect(dp.updateData).toHaveBeenCalled();
        });
        it("should use the correct path", () => {
            gs.removeOwnerGroupings(groupingPath, ownerGroupingToRemove, onSuccess, onError);
            httpBackend.expectPOST(BASE_URL + groupingPath + "/" + ownerGroupingToRemove + "/removeOwnerGroupings").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("removeAdmin", () => {
        let adminToRemove;
        it("should call dataProvider.updateData", () => {
            spyOn(dp, "updateData");
            gs.removeAdmin(adminToRemove, onSuccess, onError);
            expect(dp.updateData).toHaveBeenCalled();
        });
        it("should use the correct path", () => {
            gs.removeAdmin(adminToRemove, onSuccess, onError);
            httpBackend.expectPOST(BASE_URL + adminToRemove + "/removeAdmin").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("getMemberAttributeResults", () => {
        let member = "";
        it("should call dataProvider.loadDataWithBody", () => {
            spyOn(dp, "loadDataWithBody");
            gs.getMemberAttributeResults(member, onSuccess, onError);
            expect(dp.loadDataWithBody).toHaveBeenCalled();
        });
        it("should use the correct path", () => {
            gs.getMemberAttributeResults(member, onSuccess, onError);
            httpBackend.expectPOST(BASE_URL + "members").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("getMemberAttributeResultsAsync", () => {
        let member = "";
        it("should call dataProvider.loadDataWithBodyAsync", () => {
            spyOn(dp, "loadDataWithBodyAsync");
            gs.getMemberAttributeResultsAsync(member, onSuccess, onError);
            expect(dp.loadDataWithBodyAsync).toHaveBeenCalled();
        });
        it("should use the correct path", () => {
            gs.getMemberAttributeResultsAsync(member, onSuccess, onError);
            httpBackend.expectPOST(BASE_URL + "members/membersAsync").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("optOut", () => {
        it("should call dataProvider.updateData", () => {
            spyOn(dp, "updateData");
            gs.optOut(groupingPath, onSuccess, onError);
            expect(dp.updateData).toHaveBeenCalled();
        });
        it("should use the correct path", () => {
            gs.optOut(groupingPath, onSuccess, onError);
            httpBackend.expectPOST(BASE_URL + groupingPath + "/optOut").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("optIn", () => {
        it("should call dataProvider.updateData", () => {
            spyOn(dp, "updateData");
            gs.optIn(groupingPath, onSuccess, onError);
            expect(dp.updateData).toHaveBeenCalled();
        });

        it("should use the correct path", () => {
            gs.optIn(groupingPath, onSuccess, onError);
            httpBackend.expectPOST(BASE_URL + groupingPath + "/optIn").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("getMembershipResults", () => {
        it("should call dataProvider.loadData", () => {
            spyOn(dp, "loadData");
            gs.getMembershipResults(onSuccess, onError);
            expect(dp.loadData).toHaveBeenCalled();
        });

        it("should use the correct path", () => {
            gs.getMembershipResults(onSuccess, onError);
            httpBackend.expectGET(BASE_URL + "members/memberships").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("manageSubjectResults", () => {
        let member = "";
        it("should call dataProvider.loadData", () => {
            spyOn(dp, "loadData");
            gs.manageSubjectResults(member, onSuccess, onError);
            expect(dp.loadData).toHaveBeenCalled();
        });

        it("should use the correct path", () => {
            gs.manageSubjectResults(member, onSuccess, onError);
            httpBackend.expectGET(BASE_URL + "members/" + member + "/groupings").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("getNumberOfMemberships", () => {
        it("should call dataProvider.loadData", () => {
            spyOn(dp, "loadData");
            gs.getNumberOfMemberships(onSuccess, onError);
            expect(dp.loadData).toHaveBeenCalled();
        });

        it("should use the correct path", () => {
            gs.getNumberOfMemberships(onSuccess, onError);
            httpBackend.expectGET(BASE_URL + "members/memberships/count").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });

    });
    describe("getMembershipAssignmentForUser", () => {
        const uid = "";
        it("should call dataProvider.loadData", () => {
            spyOn(dp, "loadData");
            gs.getMembershipAssignmentForUser(onSuccess, onError, uid);
            expect(dp.loadData).toHaveBeenCalled();
        });

        it("should use the correct path", () => {
            gs.getMembershipAssignmentForUser(onSuccess, onError, uid);
            httpBackend.expectGET(BASE_URL + "members/" + uid + "/groupings").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("getOptInGroups", () => {
        it("should call dataProvider.loadData", () => {
            spyOn(dp, "loadData");
            gs.getOptInGroups(onSuccess, onError);
            expect(dp.loadData).toHaveBeenCalled();
        });

        it("should use the correct path", () => {
            gs.getOptInGroups(onSuccess, onError);
            httpBackend.expectGET(BASE_URL + "groupings/optInGroups").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("updateOptIn", () => {
        let optInOn;
        it("should call dataProvider.updateData", () => {
            spyOn(dp, "updateData");
            gs.updateOptIn(groupingPath, optInOn, onSuccess, onError);
            expect(dp.updateData).toHaveBeenCalled();
        });
        it("should use the correct path", () => {
            gs.updateOptIn(groupingPath, optInOn, onSuccess, onError);
            httpBackend.expectPOST(BASE_URL + "groupings/" + groupingPath + "/opt-attribute/IN/" + optInOn).respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("updateOptOut", () => {
        let optOutOn;
        it("should call dataProvider.updateData", () => {
            spyOn(dp, "updateData");
            gs.updateOptOut(groupingPath, optOutOn, onSuccess, onError);
            expect(dp.updateData).toHaveBeenCalled();
        });
        it("should use the correct path", () => {
            gs.updateOptOut(groupingPath, optOutOn, onSuccess, onError);
            httpBackend.expectPOST(BASE_URL + "groupings/" + groupingPath + "/opt-attribute/OUT/" + optOutOn).respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("resetGroup", () => {
        let include;
        let exclude;
        it("should call dataProvider.updateData", () => {
            spyOn(dp, "updateData");
            gs.resetGroup(groupingPath, include, exclude, onSuccess, onError);
            expect(dp.updateData).toHaveBeenCalled();
        });

        it("should use the correct path", () => {
            gs.resetGroup(groupingPath, include, exclude, onSuccess, onError);
            httpBackend.expectPOST(BASE_URL + groupingPath + "/" + include + "/" + exclude + "/resetGroup").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("resetIncludeGroupAsync", () => {
        it("should call dataProvider.updateDataAsync", () => {
            spyOn(dp, "updateDataAsync");
            gs.resetIncludeGroupAsync(groupingPath, onSuccess, onError);
            expect(dp.updateDataAsync).toHaveBeenCalled();
        });

        it("should use the correct path", () => {
            gs.resetIncludeGroupAsync(groupingPath, onSuccess, onError);
            httpBackend.expectPOST(BASE_URL + groupingPath + "/resetIncludeGroupAsync").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("resetExcludeGroupAsync", () => {
        it("should call dataProvider.updateDataAsync", () => {
            spyOn(dp, "updateDataAsync");
            gs.resetExcludeGroupAsync(groupingPath, onSuccess, onError);
            expect(dp.updateDataAsync).toHaveBeenCalled();
        });

        it("should use the correct path", () => {
            gs.resetExcludeGroupAsync(groupingPath, onSuccess, onError);
            httpBackend.expectPOST(BASE_URL + groupingPath + "/resetExcludeGroupAsync").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("getSyncDestList", () => {
        it("should call dataProvider.loadData", () => {
            spyOn(dp, "loadData");
            gs.getSyncDestList(groupingPath, onSuccess, onError);
            expect(dp.loadData).toHaveBeenCalled();
        });

        it("should use the correct path", () => {
            gs.getSyncDestList(groupingPath, onSuccess, onError);
            httpBackend.expectGET(BASE_URL + "groupings/" + groupingPath + "/sync-destinations").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("updateSyncDest", () => {
        let syncDestId;
        let turnOn;
        it("should call dataProvider.updateData", () => {
            spyOn(dp, "updateData");
            gs.updateSyncDest(groupingPath, syncDestId, turnOn, onSuccess, onError);
            expect(dp.updateData).toHaveBeenCalled();
        });

        it("should use the correct path for enable", () => {
            gs.updateSyncDest(groupingPath, syncDestId, true, onSuccess, onError);
            httpBackend.expectPOST(BASE_URL + "groupings/" + groupingPath + "/syncDests/" + syncDestId + "/true").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });

        it("should use the correct path for disable", () => {
            gs.updateSyncDest(groupingPath, syncDestId, false, onSuccess, onError);
            httpBackend.expectPOST(BASE_URL + "groupings/" + groupingPath + "/syncDests/" + syncDestId + "/false").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("groupingOwners", () => {
        it("should call dataProvider.loadData", () => {
            spyOn(dp, "loadData");
            gs.groupingOwners("groupingPath", onSuccess, onError);
            expect(dp.loadData).toHaveBeenCalled();
        });

        it("should use the correct path", () => {
            let groupingPath = "tmp:tst01name:groupPath01";
            gs.groupingOwners(groupingPath, onSuccess, onError);
            httpBackend.expectGET(BASE_URL + "grouping/tmp:tst01name:groupPath01/owners").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("getGroupingsOwned", () => {
        it("should call dataProvider.loadData", () => {
            spyOn(dp, "loadData");
            gs.getGroupingsOwned(onSuccess, onError);
            expect(dp.loadData).toHaveBeenCalled();
        });
        it("should use the correct path", () => {
            gs.getGroupingsOwned(onSuccess, onError);
            httpBackend.expectGET(BASE_URL + "owners/groupings").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("getNumberOfGroupings", () => {
        it("should call dataProvider.loadData", () => {
            spyOn(dp, "loadData");
            gs.getNumberOfGroupings(onSuccess, onError);
            expect(dp.loadData).toHaveBeenCalled();
        });
        it("should use the correct path", () => {
            gs.getNumberOfGroupings(onSuccess, onError);
            httpBackend.expectGET(BASE_URL + "owners/groupings/count").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("getNumberOfAllOwners", () => {
        it("should call dataProvider.loadData", () => {
            spyOn(dp, "loadData");
            gs.getNumberOfAllOwners(onSuccess, onError);
            expect(dp.loadData).toHaveBeenCalled();
        });
        it("should use the correct path", () => {
            gs.getNumberOfAllOwners(groupingPath, onSuccess, onError);
            httpBackend.expectGET(BASE_URL + "groupings/" + groupingPath + "/owners/count").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("getDuplicateOwners", () => {
        it("should call dataProvider.loadData", () => {
            spyOn(dp, "loadData");
            gs.getDuplicateOwners(onSuccess, onError);
            expect(dp.loadData).toHaveBeenCalled();
        });
        it("should use the correct path", () => {
            gs.getDuplicateOwners(groupingPath, onSuccess, onError);
            httpBackend.expectGET(BASE_URL + "groupings/" + groupingPath + "/owners/duplicates").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });


    describe("getNumberOfGroupingMembers", () => {
        it("should call dataProvider.loadData", () => {
            spyOn(dp, "loadData");
            const groupingPath = "tmp:tst01name:groupPath01";
            gs.getNumberOfGroupingMembers(groupingPath, onSuccess, onError);
            expect(dp.loadData).toHaveBeenCalled();
        });
        it("should use the correct path", () => {
            const groupingPath = "tmp:tst01name:groupPath01";
            gs.getNumberOfGroupingMembers(groupingPath, onSuccess, onError);
            httpBackend.expectGET(BASE_URL + "groupings/" + groupingPath + "/count").respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("requestGroupingRetirement", () => {
        it("should call dataProvider.updateData", () => {
            spyOn(dp, "updateData");

            gs.requestGroupingRetirement(groupingPath, onSuccess, onError);

            expect(dp.updateData).toHaveBeenCalledWith(
                BASE_URL + "groupings/" + groupingPath + "/retirement-requests",
                onSuccess,
                onError
            );
        });

        it("should use the correct path", () => {
            gs.requestGroupingRetirement(groupingPath, onSuccess, onError);
            httpBackend.expectPOST(
                BASE_URL + "groupings/" + groupingPath + "/retirement-requests"
            ).respond(200);
            expect(httpBackend.flush).not.toThrow();
        });
    });

    describe("encodeParameterizedQueryString", () => {
        it("should encode a parameterized query string", () => {
            let params = {
                "pageNumber": 1,
                "pageSize": 2,
                "sortBy": "name",
                "isAscending": true
            };
            let result = gs.encodeParameterizedQueryString(params);
            expect(result).toEqual("pageNumber=1&pageSize=2&sortBy=name&isAscending=true");
        });
    });

    describe("getNumberOfGroupings", () => {
        it("should call dataProvider.loadData", () => {
            spyOn(dp, "loadData");
            gs.throwException(onSuccess, onError);
            expect(dp.loadData).toHaveBeenCalled();
        });
    });
});
