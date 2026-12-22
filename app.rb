require "bundler/setup"
require "json"
require "sinatra/base"
require "haml"

class Transit < Sinatra::Base
  set :root, __dir__

  # Live routes API. APIfy on Heroku no longer responds; see mock/README.md.
  LIVE_ROUTES_URL = "http://apify.heroku.com/api/chennai_bus_routes.json".freeze
  MOCK_ROUTES_PATH = "/mock/chennai_bus_routes.json".freeze
  MOCK_ROUTES_FILE = File.join(__dir__, "mock", "chennai_bus_routes.json").freeze
  JSONP_CALLBACK = /\A[A-Za-z_$][\w$.]*\z/

  configure do
    enable :sessions
  end

  helpers do
    # Where the page loads routes from: ROUTES_URL if set, the mock with
    # MOCK_ROUTES=1 or ?mock=1, otherwise the live APIfy API.
    def routes_url
      return ENV["ROUTES_URL"] if ENV["ROUTES_URL"] && !ENV["ROUTES_URL"].empty?
      return MOCK_ROUTES_PATH if ENV["MOCK_ROUTES"] == "1" || params["mock"] == "1"

      LIVE_ROUTES_URL
    end
  end

  get "/" do
    haml :index
  end

  # Serves the mock routes the way APIfy did: a JSONP call with the routes as a
  # JSON string when `callback` is given, plain JSON otherwise.
  get MOCK_ROUTES_PATH do
    routes = File.read(MOCK_ROUTES_FILE)
    callback = params["callback"]
    if callback
      halt 400, "invalid callback" unless callback.match?(JSONP_CALLBACK)
      content_type "text/javascript"
      "#{callback}(#{JSON.generate(JSON.generate(JSON.parse(routes)))});"
    else
      content_type :json
      routes
    end
  end
end
