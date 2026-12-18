/*  Main app that initializes the angular controller. */
/* global angular */
"use strict";
const UHGroupingsApp = angular.module("UHGroupingsApp", ["ui.bootstrap"]);

UHGroupingsApp.controller("UHGroupingsApp", ($scope) => {
    $scope.message = "msg";
});

UHGroupingsApp.config(($httpProvider) => {
    $httpProvider.interceptors.push(($q, $log) => ({
        responseError(response) {
            if (response.xhrStatus !== "abort"
                && [-1, 0, 503].includes(response.status)) {
                $log.warn("Groupings request interrupted or unavailable", response.status);
            }
            return $q.reject(response);
        }
    }));
});
