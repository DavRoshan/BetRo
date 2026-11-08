#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE(AppleMusicScannerModule, NSObject)

RCT_EXTERN_METHOD(scanLocalMusic:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(scanSandboxFiles:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

@end

