/* global _, angular, UHGroupingsApp */

(() => {

    /**
     * This controller contains shared functions between the all pages.
     * @param $scope - binding between controller and HTML page
     * @param $controller - service for instantiating controllers
     * @param $window - the browser window object
     * @param $uibModal - the UI Bootstrap service for creating modals
     * @param groupingsService - service for creating requests to the groupings API
     * @param userService - service for accessing logged-in user's data.
     * @param Message - message hub.
     */

    function GeneralJsController($scope, $controller, $window, $uibModal, Message, userService, groupingsService ) {
        // This is a regex Pattern that contains all valid UH Identifiers which consists of uid (Username) and uhUuid (UH Numbers) chars.
        $scope.uhIdentifierPattern = new RegExp("^[_?a-z-?@?0-9]{2,64}$");
        $scope.currentUser = {};

        $scope.group = "";
        $scope.resStatus = 0;
        $scope.showAdminTab = true;

        //Retrieve table column settings from local storage or default value if local storage is empty
        $scope.columnDisplaySetting = localStorage.getItem("columnDisplaySetting") ?? "description";
        $scope.showDescriptionColumn = JSON.parse(localStorage.getItem("showDescriptionColumn") ?? true);
        $scope.showGroupingPathColumn = JSON.parse(localStorage.getItem("showPathColumn") ?? false);

        angular.extend(this, $controller("TableJsController", { $scope }));

        userService.getCurrentUser().then((res) => {
            $scope.currentUser = {
                uid: res.data.uid,
                uhUuid: res.data.uhUuid
            };
            $scope.feedbackEmail = $scope.currentUser.uid + Message.Csv.EMAIL_SUFFIX;
        });

        /**
         * Shows/hides admin tabs: Manage Groupings, Manage Admins, Manage Subject
         */
        $scope.toggleShowAdminTab = () => {
            $scope.showAdminTab = $scope.showAdminTab === false;
        };

        /**
         * Display a modal for errors in loading data from the API.
         */
        $scope.displayApiErrorModal = (response) => {
            const status = response?.status;
            const connectionLost = status === -1 || status === 0
                || response?.data?.resultCode === "API_CONNECTION_UNAVAILABLE";
            $scope.apiErrorMessage = connectionLost
                ? "The connection to Groupings was interrupted. Check for any changes before trying again."
                : status === 503
                    ? "Groupings is temporarily unavailable. Check for any changes before trying again."
                    : "";
            $scope.loading = false;
            $scope.apiErrorModalInstance = $uibModal.open({
                templateUrl: "modal/apiError",
                scope: $scope,
                backdrop: "static",
                keyboard: false,
                ariaLabelledBy: "api-error-modal"
            });
        };

        /**
         * Close the API error modal.
         */
        $scope.closeApiError = () => {
            $scope.apiErrorModalInstance.close();
        };

        /**
         * Checks that a users name matches the pattern of either a valid uid or a uhUuid.
         * @param {Object[]|string} names - An array of users or string of a single user to validate.
         * @returns {Object[]|string} - An array of valid users or valid string of a user .
         */
        $scope.sanitizer = (names) => {
            const validNames = [];
            for (const name of [].concat(names)) {
                if (name) {
                    const trimmedLowercaseName = name.toLowerCase().trim();
                    if (trimmedLowercaseName != null && $scope.uhIdentifierPattern.test(trimmedLowercaseName)) {
                        const validInput = trimmedLowercaseName.match($scope.uhIdentifierPattern);
                        validNames.push(validInput.toString());
                    }
                }
            }
            return _.isString(names) ? validNames.toString() : validNames;
        };

        /**
         * Set a style attribute of a html component associated with id.
         * @param {string} id - id of html component
         * @param {string} attribute - the css attribute
         * @param {string} setAs - set attribute to
         */
        $scope.changeStyleAttribute = (id, attribute, setAs) => {
            document.getElementById(id).style[`${attribute}`] = setAs;
        };

        /**
         * Display a modal with a title, and body message. The modal will close in the case of pressing the ok button
         * and will cancel if the timeTillClose is set and time runs out. The modal will not timeout unless the
         * timeTillClose is set.
         */
        $scope.displayDynamicModal = (title, body, timeTillClose) => {
            $scope.currentModalTitle = title;
            $scope.currentModalTitleKebabCase = title.replace(/ /g, "-").toLowerCase();
            $scope.currentModalBody = body;

            $scope.dynamicModal = $uibModal.open({
                templateUrl: "modal/dynamicModal",
                scope: $scope,
                backdrop: "static",
                ariaLabelledBy: $scope.currentModalTitleKebabCase + "-modal"
            });

            if (!_.isUndefined(timeTillClose)) {
                let closeOnTimeout = () => {
                    $scope.dynamicModal.dismiss();
                };
                setTimeout(closeOnTimeout, timeTillClose);
            }
            $scope.closeDynamicModal = () => {
                $scope.dynamicModal.close();
            };
        };

        /**
         * Display a modal telling the user that they do not have access to perform this action and that they
         * will be logged out and redirected to the homepage.
         */
        $scope.displayRoleErrorModal = () => {
            $scope.loading = false;
            $scope.RoleErrorModalInstance = $uibModal.open({
                templateUrl: "modal/roleErrorModal",
                scope: $scope,
                backdrop: "static",
                keyboard: false,
                ariaLabelledBy: "role-error-modal"
            });
        };

        $scope.resetErrors = () => {
            $scope.resStatus = 0;
            $scope.emptyInput = false;
            $scope.emptySelect = false;
            $scope.containsInput = false;
            $scope.invalidInput = false;
            $scope.containsDeptAcc = false;
            $scope.containsServiceAccAdmin = false;
            $scope.addInputError = false;
            $scope.removeInputError = false;
            $scope.invalidMembers = [];
        };

        /**
         * Removes error message and resets errors
         */
        $scope.dismissErrors = () => {
            $scope.errorDismissed = true;
            $scope.resetErrors();
        };

        /**
         * Gets cookie information
         * @param cname = name of cookie you want to look for.
         * @returns {*}
         */
        $scope.getCookie = (cname) => {
            let name = cname + "=";
            let decodedCookie = decodeURIComponent(document.cookie);
            let ca = decodedCookie.split(";");
            for (let c of ca) {
                while (c.charAt(0) === " ") {
                    c = c.substring(1);
                }
                if (c.indexOf(name) === 0) {
                    return c.substring(name.length, c.length);
                }
            }
            return "";
        };

        /**
         * Log out the user and redirect them to the home page
         */
        $scope.proceedLogoutUser = () => {
            const basePath = $scope.getBasePath();
            $window.location.href = basePath;
            let r = new XMLHttpRequest();
            r.open("POST", `${basePath}/logout`, true);
            r.setRequestHeader("X-XSRF-TOKEN", $scope.getCookie("XSRF-TOKEN"));
            r.send();
        };

        /**
         * Redirect the user to the feedback page.
         */
        $scope.proceedRedirectFeedback = () => {
            $window.location.href = `${$scope.getBasePath()}/feedback`;
        };

        /**
         * Redirect the user to the home page.
         */
        $scope.proceedRedirect = () => {
            $window.location.href = $scope.getBasePath();
        };

        /**
         * Shows column when radio button is selected in table column settings dropdown then
         * saves it to local storage.
         * @param column {string} - the column to show
         */
        $scope.showColumn = (column) => {
            $scope.columnDisplaySetting = column;
            $scope.showDescriptionColumn = (column === "description") || (column === "all");
            $scope.showGroupingPathColumn = (column === "groupingPath") || (column === "all");

            localStorage.setItem("columnDisplaySetting", $scope.columnDisplaySetting);
            localStorage.setItem("showDescriptionColumn", JSON.stringify($scope.showDescriptionColumn));
            localStorage.setItem("showPathColumn", JSON.stringify($scope.showGroupingPathColumn));

            const refilterIfPresent = (list, pagedListVar, pageVar, query) => {
                if (_.isArray(list)) {
                    $scope.filter(list, pagedListVar, pageVar, query, true);
                }
            };
            refilterIfPresent($scope.groupingsList, "pagedItemsGroupings", "currentPageGroupings", $scope.groupingsQuery);
            refilterIfPresent($scope.membershipsList, "pagedItemsMemberships", "currentPageMemberships", $scope.membersQuery);
            refilterIfPresent($scope.optInList, "pagedItemsOptInList", "currentPageOptIn", $scope.optInQuery);
        };

        /**
         * Returns the correct basePath (/uhgroupings or /its/uhgroupings)
         */
        $scope.getBasePath = () => {
            const pathSegments = $window.location.pathname.split("/");

            if (pathSegments.includes("its")) {
                return "/its/uhgroupings";
            }
            return "/uhgroupings";
        };

        /**
         * Used with ng-keydown directive in HTML to click using the enter key.
         * @param event - pass in $event in HTML
         */
        $scope.clickWithEnter = (event) => {
            if (event.keyCode === 13) {
                event.target.click();
                event.preventDefault();
            }
        };

        /**
         * Copy the path of a grouping through the clipboard button
         * @param {Object} grouping - the current selected grouping
         */
        $scope.copyPath = (grouping) => {
            $("[data-content='copy']").popover("hide");

            $("[data-content='copied!']").popover();
            setTimeout(() => {
                $("[data-content='copied!']").popover("hide");
            }, 1000);

            let copyText = document.getElementById(grouping.path);
            copyText.select();
            document.execCommand("copy");
        };

        /**
         * Toggle 'copy' popover when clipboard is being hovered.
         */
        $scope.hoverCopy = () => {
            $("[data-content='copy']").popover();
        };

        /**
         * Checks if member is service account using a machine identity uid with a leading underscore.
         * @param {object} member - member object
         * @returns {boolean}
         */
        $scope.isServiceAccount = (member) => {
            const uid = member?.uid ?? "";
            return uid.startsWith("_");
        };

        /**
         * Checks whether  member has a non-empty uhUuid assigned.
         * @param {object} member - member object
         * @returns {boolean}
         */
        $scope.hasAssignedUhUuid = (member) => {
            return !_.isEmpty(member?.uhUuid);
        };

        /**
         * Checks if a member is a departmental account.
         * Departmental accounts are non-service accounts whose uhUuid matches uid, or have no uhUuid.
         * @param {object} member - member object
         * @returns {boolean}
         */
        $scope.isDepartmentAccount = (member) => {
            const uid = member?.uid ?? "";
            const uhUuid = member?.uhUuid ?? "";
            return !$scope.isServiceAccount(member) && (uid === uhUuid || _.isEmpty(uhUuid));
        };

        /**
         * Checks if any members in the add list are departmental accounts.
         * @param {object[]} membersToAdd - members to add to a group or admin
         * @returns {boolean}
         */
        $scope.checkForDeptAccount = (membersToAdd) => {
            return membersToAdd.some((member) => $scope.isDepartmentAccount(member));
        };

        /**
         * Checks if any service accounts are missing a required uhUuid assignment.
         * @param {object[]} membersToAdd - members to add to a group or admin
         * @returns {boolean}
         */
        $scope.checkForServiceAccountWithoutUhUuid = (membersToAdd) => {
            return membersToAdd.some((member) => $scope.isServiceAccount(member) && !$scope.hasAssignedUhUuid(member));
        };

        /**
         * True if any member is a service account (machine identity uid with a leading underscore).
         * @param {object[]} membersToAdd - members to evaluate
         * @returns {boolean}
         */
        $scope.checkForServiceAccountMembers = (membersToAdd) => {
            return membersToAdd.some((member) => $scope.isServiceAccount(member));
        };

        /**
         * Switch between action tabs (Reset Grouping and Diagnostics)
         * @param event - The click event
         * @param tabId - The ID of the tab content to show
         */
        $scope.switchActionTab = (event, tabId) => {
            event.preventDefault();

            // Get the actions display container
            const actionsContainer = document.getElementById("actions-display");
            if (!actionsContainer) {
                return;
            }

            // Hide all tab panes within actions container only
            const tabPanes = actionsContainer.querySelectorAll(".tab-pane");
            tabPanes.forEach(pane => {
                pane.classList.remove("show", "active");
            });

            // Remove active class from all tab links within actions container
            const tabLinks = actionsContainer.querySelectorAll(".nav-tabs .nav-link");
            tabLinks.forEach(link => {
                link.classList.remove("active");
                link.setAttribute("aria-selected", "false");
            });

            // Show the selected tab pane
            const selectedPane = actionsContainer.querySelector("#" + tabId);
            if (selectedPane) {
                selectedPane.classList.add("show", "active");
            }

            // Add active class to the clicked tab link
            event.target.classList.add("active");
            event.target.setAttribute("aria-selected", "true");
        };
    }

    UHGroupingsApp.controller("GeneralJsController", GeneralJsController);
})();
