---
title: "About"
date: 2021-11-15T10:10:26-06:00
draft: false
---
## Who am I?

* Over a decade's worth of experience in Software Quality, including automation, reporting, and tools/framework development
* QA and DevOps Culture Advocate (focusing on CI-CD)
* Advocate for Modern Testing Principles, QAOPS, and Lean Software practices.

## Smarts

| University | Major | Years |
| -- | -- | -- |
| Webster University | Master of Business Administration (MBA) | 2016 – 2019 |
| DeVry University | B.S., Computer Information Systems | 2002 – 2006 |

## Gigs

**Knock** _Remote_ (Sep 2020 - Nov 2021)
* Nurtured a quality culture by continuously educating developers and leads about modern testing principles, QAOPS/DevTestops, introduction to training materials, and 1:1 quality coaching with all developers around testing. I created the bug bash process that was successfully used in two major platform releases in place of some existing frameworks.
* Introduced an On-Call rotation through Datadog monitoring, Pager Duty integration, and standardized the Root Cause Analysis (RCA) process for post-mortems
* Created an End to End test framework written in Node.js and Playwright. It is executed within a docker-compose orchestration and is currently running in the continuous integration pipeline.
* Created an Integration Test Framework written in Node.js utilizing Swagger client generation for testing in Node TAP. The tests run against an ephemeral instance of our microservices, allowing us to shift integration testing left of the merge to master. The tests are reporting to Datadog and run through Circle CI pre-master.
* Created a Mobile End to End framework written in Node.js and Detox for React Native. Executions are done against Android and iOS builds of our mobile application.
* Helped maintain the Circle CI pipeline by introducing test framework execution, test reporting, and SonarCloud/SonarQube scanning. The Github pull requests are decorated with both CI results and SonarCloud outcomes.

**Cowbell** _Remote_ (May 2020 – Sep 2020)
* Developed and maintained a Jenkins Continuous Integration server through Jenkins Pipeline, Jenkins Job Builder, Groovy, and Makefiles. We were able to standardize all microservices through one pipeline and all user interface (React) code through another with one Groovy Pipeline (see: https://github.com/ematta/jenkins-shared-pipeline-example)
* Created a Cypress-based UI automation framework for a React application. This was written in Node.js and executed at the pipeline through docker-compose.
* Created learning opportunities for deeper dives into testing and technology, such as a deep dive into Git’s inner workings, workshops around end-to-end testing. I also maintained office hours for helping our developers through testing difficulties.

**Elastic**  _Remote_ (Dec 2017 – May 2020)
* Developed and documented test framework in Node.js and Webdriver.io (Selenium) that executed inside docker-compose which contained a selenium grid and the framework itself which ran in Jenkins and reported results to Allure
* Developed and documented API test framework in Python Unittest and OpenAPI to test our billing infrastructure that executed inside a docker container and reported to Elasticsearch/Kibana visualization tool via Jenkins CI-CD
* Developed and documented API test framework in Scala/ScalaTest and SwaggerApi to test the microservices platform that executed within a Jenkins worker node and reported to Elasticsearch/Kibana visualization tool 
* Built integration points in our QA environment for Recurly, Heroku, and other internal services, using Ansible and Terraform, for more robust integration point testing through end to end frameworks 
* Created a quality culture within cross-functional teams with an active contribution to both integration and functional (end-to-end) test frameworks from developers, as well as successfully encouraging Quality Assurance Engineers to contribute and participate in GitHub pull requests
* Worked in a distributed, remote, team using a video conferencing tool like Zoom, communication tools like Slack and Gmail, and documentation tools like Google Docs and GitHub issues (with Markdown)

**Carbon Black** _Remote_ (Jan 2017 – Dec 2017)
* Developed and documented API test framework in Python, pytest, SwaggerApi, and pytest-xdist to test Next-Generation Antivirus cloud endpoints that executed within a Jenkins worker node and reported to Flowdock the JUnit test report
* Developed and documented UI test framework in Python, behave, BrowserMob proxy, and Selenium to test Customer Portal which executed against a selenium docker container within a Jenkins worker node and reported to Flowdock the JUnit test report (originally written in Node.js and Cucumber.js)
* Worked in a distributed, remote, agile scrum team using a video conferencing tool like Zoom, communication tools like Flowdock and Outlook, and documentation tools like Jira (X-Ray) and GitLab issues (with Markdown)
* Mentored and drove the quality assurance team's engagement within their respective scrum teams to help both product owners and developers to take advantage of the tools built for testing

**Rackspace** _San Antonio, TX_ (Nov 2014 - Jan 2017)
* Developed on a legacy Python 2.7 application which used a legacy ExtJS frontend and Postgresql database, including the introduction and development of unit tests written with pytest and MagicMock and the inclusion of flake8/pep8 static code analysis on GitHub through commit hooks
* Architected and developed RESTful application in Python 3, Flask, and SQLAlchemy (which included automated testing and static code analysis) which was to replace Rails 2.0 service that was out of PCI compliance
* Lead and mentored quality assurance engineers on the use and development of in-house Selenium tools, as well as helping them with contributing to both the automation frameworks, participating in production code GitHub issues, and facilitating cross-team communications
* Developed and documented UI test framework in Ruby, Merlot (in-house Selenium), and Cucumber to test Sales and Contract portal which executed against a Selenium Grid, executed in Jenkins worker, and reported to Slack the JUnit test report (this was a major re-write of the original Ruby tooling); framework included performance metrics from browser regarding page loading and RESTful calls to help facilitate execution
* Developed and documented load test framework in Gatling (Scala) to test Sales and Contract portal UI and APIs which executed locally and reported its findings through both command line output and visualization charts

**Westpoint Underwriters** _Pinellas Park, FL_ (Oct 2010 - Nov 2014)
* Developed and documented UI test framework in Ruby, WATIR, and Cucumber to test Insurance and Underwriting portals which executed within an in-house Continuous Integration server that hosted a Sinatra/Slim website where Manual QA Engineers can upload gherkin scripts to validate insurance policies (based on information in the gherkin script)
* Developed QA tools that included SQL Server/HTML/Excel/PDF comparisons using Ruby and rpdfbox, static code analyzer for SVN commits of test framework code, JMeter load tests (on EC2 container) which included visualization reports written in dimple.js and d3 charts, and in-house CI pipeline managed on Hyper-V and Windows 2008 servers
* Created the QA Automation department, implemented agile kanban methodology to the new team, and managed two Software Development Engineers in Test
* Developed requirements for Craigslist competitor and managed onshore development team's progress during the development of the YourList project
* Developed and documented test framework in Selenium 1.x (for UI), PHPUnit (for unit tests) and static code analyzers (for PHP codebase) that executed under PHPUnderControl/CruiseControl CI pipeline and reported to the team via phpUnderControl's visualizations

**Zones, LLC** _Auburn, WA_ (Mar 2009 – Oct 2009)
* Developed and documented UI test framework in RIA test to test customer portal, and JUnit unit tests for developers, which executed locally, and reported pass/fail in the IDE used
* Worked in agile scrumban team writing test cases, test plans, managed release process for quality control (for all services) which includes release control verification